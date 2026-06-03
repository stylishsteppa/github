import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { generateReport } from '@/lib/openai';
import { ReportMetrics } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { reportId, metrics: metricsInput } = await request.json();

    if (!reportId) {
      return NextResponse.json({ error: 'Report ID is required' }, { status: 400 });
    }

    // Fetch report and client data
    const { data: report, error: reportError } = await supabase
      .from('reports')
      .select('*, clients(*)')
      .eq('id', reportId)
      .eq('user_id', user.id)
      .single();

    if (reportError || !report) {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 });
    }

    // Fetch latest metrics if not provided
    let metrics: Partial<ReportMetrics> = metricsInput || {};
    if (!metricsInput) {
      const { data: metricsData } = await supabase
        .from('report_metrics')
        .select('*')
        .eq('report_id', reportId)
        .single();
      metrics = metricsData || {};
    }

    // Get user's API key
    const { data: profile } = await supabase
      .from('profiles')
      .select('openai_api_key')
      .eq('id', user.id)
      .single();

    const apiKey = profile?.openai_api_key || undefined;

    // Build a complete metrics object with defaults
    const fullMetrics: ReportMetrics = {
      id: metrics.id || '',
      report_id: reportId,
      followers_start: metrics.followers_start ?? 0,
      followers_end: metrics.followers_end ?? 0,
      reach: metrics.reach ?? 0,
      impressions: metrics.impressions ?? 0,
      likes: metrics.likes ?? 0,
      comments: metrics.comments ?? 0,
      shares: metrics.shares ?? 0,
      saves: metrics.saves ?? 0,
      link_clicks: metrics.link_clicks ?? 0,
      leads: metrics.leads ?? 0,
      sales: metrics.sales ?? 0,
      top_post_title: metrics.top_post_title || null,
      top_post_reach: metrics.top_post_reach ?? 0,
      top_post_engagement: metrics.top_post_engagement ?? 0,
    };

    const aiResult = await generateReport(report.clients, fullMetrics, report.month, report.year, apiKey);

    // Save AI results to report
    const { error: updateError } = await supabase
      .from('reports')
      .update({
        ai_summary: aiResult.ai_summary,
        what_worked: aiResult.what_worked,
        what_didnt_work: aiResult.what_didnt_work,
        best_performing_content: aiResult.best_performing_content,
        audience_insights: aiResult.audience_insights,
        recommendations: aiResult.recommendations,
        content_ideas: aiResult.content_ideas,
        updated_at: new Date().toISOString(),
      })
      .eq('id', reportId);

    if (updateError) {
      throw updateError;
    }

    return NextResponse.json(aiResult);
  } catch (error: unknown) {
    console.error('Report generation error:', error);
    const message = error instanceof Error ? error.message : 'Failed to generate report';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

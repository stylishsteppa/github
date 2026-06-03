'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Share2, Trash2, Sparkles } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Report, ReportMetrics, Client } from '@/types';
import TopBar from '@/components/layout/TopBar';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import MetricsForm from '@/components/reports/MetricsForm';
import ReportView from '@/components/reports/ReportView';
import PDFExport from '@/components/reports/PDFExport';
import { getMonthName } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const [report, setReport] = useState<Report | null>(null);
  const [metrics, setMetrics] = useState<ReportMetrics | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [tab, setTab] = useState<'metrics' | 'report'>('metrics');

  const fetchData = async () => {
    const supabase = createClient();
    const { data: reportData, error } = await supabase
      .from('reports')
      .select('*, clients(*), report_metrics(*)')
      .eq('id', id)
      .single();

    if (error || !reportData) {
      toast.error('Report not found');
      router.push('/reports');
      return;
    }

    setReport(reportData);
    setClient((reportData.clients as Client) || null);

    const metricsArr = reportData.report_metrics as ReportMetrics[];
    setMetrics(metricsArr?.[0] || null);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleSaveMetrics = async (metricsData: Partial<ReportMetrics>) => {
    setSaving(true);
    const supabase = createClient();

    if (metrics?.id) {
      const { error } = await supabase
        .from('report_metrics')
        .update(metricsData)
        .eq('id', metrics.id);
      if (error) { toast.error('Failed to save metrics'); setSaving(false); return; }
    } else {
      const { error } = await supabase
        .from('report_metrics')
        .insert({ ...metricsData, report_id: id });
      if (error) { toast.error('Failed to save metrics'); setSaving(false); return; }
    }

    toast.success('Metrics saved!');
    await fetchData();
    setSaving(false);
  };

  const handleGenerateAI = async (metricsData: Partial<ReportMetrics>) => {
    // Save metrics first
    await handleSaveMetrics(metricsData);

    setGenerating(true);
    try {
      const res = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reportId: id, metrics: metricsData }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to generate report');
      }

      toast.success('AI report generated!');
      await fetchData();
      setTab('report');
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to generate report');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this report?')) return;
    const supabase = createClient();
    await supabase.from('reports').delete().eq('id', id);
    toast.success('Report deleted');
    router.push('/reports');
  };

  const shareUrl = report?.share_token
    ? `${window.location.origin}/portal/${report.share_token}`
    : null;

  const copyShareLink = () => {
    if (!shareUrl) return;
    navigator.clipboard.writeText(shareUrl);
    toast.success('Share link copied!');
  };

  if (loading) {
    return (
      <div>
        <TopBar title="Report" profile={profile} />
        <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
      </div>
    );
  }

  if (!report) return null;

  const clientName = client?.business_name || 'Unknown client';

  return (
    <div>
      <TopBar title={`${clientName} — ${getMonthName(report.month)} ${report.year}`} profile={profile} />
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link href="/reports" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> Back to reports
          </Link>
          <div className="flex flex-wrap gap-2">
            {metrics && report.ai_summary && (
              <PDFExport report={report} metrics={metrics} clientName={clientName} />
            )}
            {shareUrl && (
              <Button size="sm" variant="outline" onClick={copyShareLink}>
                <Share2 className="w-4 h-4" /> Copy share link
              </Button>
            )}
            <Button size="sm" variant="danger" onClick={handleDelete}>
              <Trash2 className="w-4 h-4" /> Delete
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
          <button
            onClick={() => setTab('metrics')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'metrics' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Enter Metrics
          </button>
          <button
            onClick={() => setTab('report')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === 'report' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            View Report
          </button>
        </div>

        {tab === 'metrics' && (
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <MetricsForm
              initial={metrics || undefined}
              onSubmit={handleSaveMetrics}
              onGenerateAI={handleGenerateAI}
              loading={saving}
              generating={generating}
            />
          </div>
        )}

        {tab === 'report' && (
          <>
            {!report.ai_summary ? (
              <div className="bg-gray-50 rounded-xl border border-gray-200 p-12 text-center">
                <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-700 mb-2">No AI report yet</h3>
                <p className="text-gray-500 text-sm mb-6">Enter your metrics and click &quot;Generate AI Report&quot; to create a comprehensive performance analysis.</p>
                <Button onClick={() => setTab('metrics')}>
                  Enter Metrics
                </Button>
              </div>
            ) : (
              <ReportView report={report} metrics={metrics || undefined} clientName={clientName} />
            )}
          </>
        )}
      </div>
    </div>
  );
}

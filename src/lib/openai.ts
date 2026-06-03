import OpenAI from 'openai';
import { Client, ReportMetrics, AICaptionResult, AIReportResult } from '@/types';

export function getOpenAIClient(apiKey?: string): OpenAI {
  const key = apiKey || process.env.OPENAI_API_KEY;
  if (!key) throw new Error('OpenAI API key is required');
  return new OpenAI({ apiKey: key });
}

export async function generateCaptions(
  client: Client,
  notes: string,
  apiKey?: string
): Promise<AICaptionResult> {
  const openai = getOpenAIClient(apiKey);

  const prompt = `You are a social media content expert. Generate engaging content for the following business:

Business: ${client.business_name}
Industry: ${client.industry || 'Not specified'}
Brand Voice: ${client.brand_voice || 'Professional and engaging'}
Target Audience: ${client.target_audience || 'General audience'}
Monthly Goal: ${client.monthly_goal || 'Increase engagement'}
Content Notes: ${notes || 'General post'}

Please provide:
1. Three different caption options (vary in length and style)
2. Three hook options (attention-grabbing opening lines)
3. One compelling call-to-action
4. Relevant hashtags (15-20 hashtags)
5. Platform recommendation (Instagram, Facebook, TikTok, or LinkedIn) with brief reason

Respond in JSON format:
{
  "captions": ["caption1", "caption2", "caption3"],
  "hooks": ["hook1", "hook2", "hook3"],
  "cta": "call to action text",
  "hashtags": "#tag1 #tag2 ...",
  "platform_recommendation": "Platform - reason"
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.8,
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error('No response from OpenAI');

  return JSON.parse(content) as AICaptionResult;
}

export async function generateReport(
  client: Client,
  metrics: ReportMetrics,
  month: number,
  year: number,
  apiKey?: string
): Promise<AIReportResult> {
  const openai = getOpenAIClient(apiKey);

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  const monthName = monthNames[month - 1];

  const followerGrowth = metrics.followers_end - metrics.followers_start;
  const engagementRate = metrics.reach > 0
    ? (((metrics.likes + metrics.comments + metrics.shares + metrics.saves) / metrics.reach) * 100).toFixed(2)
    : '0';

  const prompt = `You are a professional social media analyst. Generate a comprehensive monthly performance report for the following client:

Client: ${client.business_name}
Industry: ${client.industry || 'Not specified'}
Period: ${monthName} ${year}
Brand Voice: ${client.brand_voice || 'Professional'}
Monthly Goal: ${client.monthly_goal || 'Increase engagement'}

Performance Metrics:
- Followers: ${metrics.followers_start} → ${metrics.followers_end} (${followerGrowth >= 0 ? '+' : ''}${followerGrowth} growth)
- Total Reach: ${metrics.reach.toLocaleString()}
- Total Impressions: ${metrics.impressions.toLocaleString()}
- Likes: ${metrics.likes.toLocaleString()}
- Comments: ${metrics.comments.toLocaleString()}
- Shares: ${metrics.shares.toLocaleString()}
- Saves: ${metrics.saves.toLocaleString()}
- Link Clicks: ${metrics.link_clicks.toLocaleString()}
- Leads Generated: ${metrics.leads}
- Sales: ${metrics.sales}
- Estimated Engagement Rate: ${engagementRate}%
- Top Post: "${metrics.top_post_title || 'N/A'}" (Reach: ${metrics.top_post_reach}, Engagement: ${metrics.top_post_engagement})

Generate a detailed, professional monthly report with actionable insights. Be specific and data-driven.

Respond in JSON format:
{
  "ai_summary": "Executive summary paragraph (3-4 sentences)",
  "what_worked": "Detailed analysis of what performed well (2-3 paragraphs)",
  "what_didnt_work": "Honest analysis of underperforming areas (1-2 paragraphs)",
  "best_performing_content": "Analysis of top content and why it succeeded (1-2 paragraphs)",
  "audience_insights": "Insights about audience behavior and preferences (1-2 paragraphs)",
  "recommendations": "5-7 specific, actionable recommendations for next month",
  "content_ideas": "10 specific content ideas for next month based on performance data"
}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const content = completion.choices[0].message.content;
  if (!content) throw new Error('No response from OpenAI');

  return JSON.parse(content) as AIReportResult;
}

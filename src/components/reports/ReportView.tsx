'use client';

import { Report, ReportMetrics } from '@/types';
import { getMonthName } from '@/lib/utils';
import { TrendingUp, TrendingDown, Users, Eye, Heart, MessageCircle, Share2, BookmarkIcon } from 'lucide-react';

interface ReportViewProps {
  report: Report;
  metrics?: ReportMetrics;
  clientName?: string;
}

export default function ReportView({ report, metrics, clientName }: ReportViewProps) {
  const followerGrowth = metrics ? metrics.followers_end - metrics.followers_start : 0;
  const totalEngagement = metrics ? metrics.likes + metrics.comments + metrics.shares + metrics.saves : 0;
  const engagementRate = metrics && metrics.reach > 0
    ? ((totalEngagement / metrics.reach) * 100).toFixed(2)
    : '0';

  return (
    <div id="report-content" className="space-y-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
        <p className="text-blue-200 text-sm font-medium mb-2">Monthly Performance Report</p>
        <h1 className="text-3xl font-bold mb-1">{clientName}</h1>
        <p className="text-xl text-blue-200">{getMonthName(report.month)} {report.year}</p>
      </div>

      {/* Metrics grid */}
      {metrics && (
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Performance Overview</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <MetricCard
              icon={<Users className="w-5 h-5" />}
              label="Follower Growth"
              value={`${followerGrowth >= 0 ? '+' : ''}${followerGrowth.toLocaleString()}`}
              sub={`${metrics.followers_start.toLocaleString()} → ${metrics.followers_end.toLocaleString()}`}
              positive={followerGrowth >= 0}
            />
            <MetricCard
              icon={<Eye className="w-5 h-5" />}
              label="Total Reach"
              value={metrics.reach.toLocaleString()}
              sub={`${metrics.impressions.toLocaleString()} impressions`}
            />
            <MetricCard
              icon={<Heart className="w-5 h-5" />}
              label="Engagement Rate"
              value={`${engagementRate}%`}
              sub={`${totalEngagement.toLocaleString()} total`}
            />
            <MetricCard
              icon={<MessageCircle className="w-5 h-5" />}
              label="Comments"
              value={metrics.comments.toLocaleString()}
              sub={`${metrics.shares.toLocaleString()} shares`}
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
            <MetricCard icon={<Heart className="w-5 h-5" />} label="Likes" value={metrics.likes.toLocaleString()} />
            <MetricCard icon={<BookmarkIcon className="w-5 h-5" />} label="Saves" value={metrics.saves.toLocaleString()} />
            <MetricCard icon={<Share2 className="w-5 h-5" />} label="Link Clicks" value={metrics.link_clicks.toLocaleString()} />
            <MetricCard label="Leads" value={metrics.leads.toLocaleString()} sub={`${metrics.sales} sales`} />
          </div>
        </div>
      )}

      {/* AI sections */}
      {report.ai_summary && (
        <ReportSection title="Executive Summary" content={report.ai_summary} accent="blue" />
      )}
      {report.what_worked && (
        <ReportSection title="What Worked" content={report.what_worked} accent="green" />
      )}
      {report.what_didnt_work && (
        <ReportSection title="Areas for Improvement" content={report.what_didnt_work} accent="yellow" />
      )}
      {report.best_performing_content && (
        <ReportSection title="Best Performing Content" content={report.best_performing_content} accent="purple" />
      )}
      {report.audience_insights && (
        <ReportSection title="Audience Insights" content={report.audience_insights} accent="blue" />
      )}
      {report.recommendations && (
        <ReportSection title="Recommendations for Next Month" content={report.recommendations} accent="green" />
      )}
      {report.content_ideas && (
        <ReportSection title="Content Ideas for Next Month" content={report.content_ideas} accent="purple" />
      )}
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  sub,
  positive,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
  positive?: boolean;
}) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      {icon && <div className="text-gray-400 mb-2">{icon}</div>}
      <p className={`text-2xl font-bold ${positive === false ? 'text-red-600' : 'text-gray-900'}`}>{value}</p>
      <p className="text-sm text-gray-600 font-medium">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  );
}

const accentStyles: Record<string, { border: string; heading: string; bg: string }> = {
  blue: { border: 'border-blue-200', heading: 'text-blue-900', bg: 'bg-blue-50' },
  green: { border: 'border-green-200', heading: 'text-green-900', bg: 'bg-green-50' },
  yellow: { border: 'border-yellow-200', heading: 'text-yellow-900', bg: 'bg-yellow-50' },
  purple: { border: 'border-purple-200', heading: 'text-purple-900', bg: 'bg-purple-50' },
};

function ReportSection({ title, content, accent }: { title: string; content: string; accent: string }) {
  const styles = accentStyles[accent] || accentStyles.blue;
  return (
    <div className={`rounded-2xl border ${styles.border} ${styles.bg} p-6`}>
      <h2 className={`text-xl font-bold ${styles.heading} mb-4`}>{title}</h2>
      <div className="prose prose-sm max-w-none">
        {content.split('\n').map((para, i) => (
          para.trim() ? <p key={i} className="text-gray-700 mb-3 last:mb-0">{para}</p> : null
        ))}
      </div>
    </div>
  );
}

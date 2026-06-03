'use client';

import { useState } from 'react';
import { ReportMetrics } from '@/types';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Sparkles } from 'lucide-react';

interface MetricsFormProps {
  initial?: Partial<ReportMetrics>;
  onSubmit: (metrics: Partial<ReportMetrics>) => Promise<void>;
  onGenerateAI: (metrics: Partial<ReportMetrics>) => Promise<void>;
  loading?: boolean;
  generating?: boolean;
}

export default function MetricsForm({ initial, onSubmit, onGenerateAI, loading, generating }: MetricsFormProps) {
  const [metrics, setMetrics] = useState({
    followers_start: initial?.followers_start ?? 0,
    followers_end: initial?.followers_end ?? 0,
    reach: initial?.reach ?? 0,
    impressions: initial?.impressions ?? 0,
    likes: initial?.likes ?? 0,
    comments: initial?.comments ?? 0,
    shares: initial?.shares ?? 0,
    saves: initial?.saves ?? 0,
    link_clicks: initial?.link_clicks ?? 0,
    leads: initial?.leads ?? 0,
    sales: initial?.sales ?? 0,
    top_post_title: initial?.top_post_title ?? '',
    top_post_reach: initial?.top_post_reach ?? 0,
    top_post_engagement: initial?.top_post_engagement ?? 0,
  });

  const setNum = (key: keyof typeof metrics) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.type === 'number' ? parseInt(e.target.value) || 0 : e.target.value;
    setMetrics((m) => ({ ...m, [key]: val }));
  };

  const engagementRate = metrics.reach > 0
    ? (((metrics.likes + metrics.comments + metrics.shares + metrics.saves) / metrics.reach) * 100).toFixed(2)
    : '0';

  const followerGrowth = metrics.followers_end - metrics.followers_start;

  return (
    <div className="space-y-6">
      {/* Stats summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Follower Growth', value: `${followerGrowth >= 0 ? '+' : ''}${followerGrowth}` },
          { label: 'Total Reach', value: metrics.reach.toLocaleString() },
          { label: 'Engagement Rate', value: `${engagementRate}%` },
          { label: 'Total Engagements', value: (metrics.likes + metrics.comments + metrics.shares + metrics.saves).toLocaleString() },
        ].map((stat) => (
          <div key={stat.label} className="bg-blue-50 rounded-xl p-3 text-center">
            <p className="text-lg font-bold text-blue-700">{stat.value}</p>
            <p className="text-xs text-blue-500">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Follower metrics */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Followers</h4>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Start of Month" type="number" min="0" value={metrics.followers_start} onChange={setNum('followers_start')} />
          <Input label="End of Month" type="number" min="0" value={metrics.followers_end} onChange={setNum('followers_end')} />
        </div>
      </div>

      {/* Reach & impressions */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Reach & Impressions</h4>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Total Reach" type="number" min="0" value={metrics.reach} onChange={setNum('reach')} />
          <Input label="Total Impressions" type="number" min="0" value={metrics.impressions} onChange={setNum('impressions')} />
        </div>
      </div>

      {/* Engagement */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Engagement</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Input label="Likes" type="number" min="0" value={metrics.likes} onChange={setNum('likes')} />
          <Input label="Comments" type="number" min="0" value={metrics.comments} onChange={setNum('comments')} />
          <Input label="Shares" type="number" min="0" value={metrics.shares} onChange={setNum('shares')} />
          <Input label="Saves" type="number" min="0" value={metrics.saves} onChange={setNum('saves')} />
          <Input label="Link Clicks" type="number" min="0" value={metrics.link_clicks} onChange={setNum('link_clicks')} />
        </div>
      </div>

      {/* Conversions */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Conversions</h4>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Leads Generated" type="number" min="0" value={metrics.leads} onChange={setNum('leads')} />
          <Input label="Sales" type="number" min="0" value={metrics.sales} onChange={setNum('sales')} />
        </div>
      </div>

      {/* Top post */}
      <div>
        <h4 className="text-sm font-semibold text-gray-700 mb-3">Top Post</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-1">
            <Input label="Post Title / Description" value={metrics.top_post_title} onChange={setNum('top_post_title')} placeholder="Best post this month..." />
          </div>
          <Input label="Post Reach" type="number" min="0" value={metrics.top_post_reach} onChange={setNum('top_post_reach')} />
          <Input label="Post Engagement" type="number" min="0" value={metrics.top_post_engagement} onChange={setNum('top_post_engagement')} />
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-3 pt-2 border-t border-gray-200">
        <Button variant="outline" onClick={() => onSubmit(metrics)} loading={loading}>
          Save Metrics
        </Button>
        <Button onClick={() => onGenerateAI(metrics)} loading={generating} className="bg-purple-600 hover:bg-purple-700">
          <Sparkles className="w-4 h-4" />
          Generate AI Report
        </Button>
      </div>
    </div>
  );
}

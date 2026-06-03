'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, Image, Calendar, BarChart3, Plus, ArrowRight, TrendingUp } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import TopBar from '@/components/layout/TopBar';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatDate } from '@/lib/utils';
import { ContentItem } from '@/types';

interface Stats {
  totalClients: number;
  totalContent: number;
  scheduledPosts: number;
  totalReports: number;
}

export default function DashboardPage() {
  const { profile } = useAuth();
  const [stats, setStats] = useState<Stats>({ totalClients: 0, totalContent: 0, scheduledPosts: 0, totalReports: 0 });
  const [recentContent, setRecentContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const supabase = createClient();

      const [clientsRes, contentRes, scheduledRes, reportsRes, recentRes] = await Promise.all([
        supabase.from('clients').select('id', { count: 'exact', head: true }),
        supabase.from('content_items').select('id', { count: 'exact', head: true }),
        supabase.from('content_items').select('id', { count: 'exact', head: true }).eq('status', 'Scheduled'),
        supabase.from('reports').select('id', { count: 'exact', head: true }),
        supabase.from('content_items').select('*, clients(business_name)').order('created_at', { ascending: false }).limit(5),
      ]);

      setStats({
        totalClients: clientsRes.count || 0,
        totalContent: contentRes.count || 0,
        scheduledPosts: scheduledRes.count || 0,
        totalReports: reportsRes.count || 0,
      });

      setRecentContent(recentRes.data || []);
      setLoading(false);
    };

    fetchStats();
  }, []);

  const greeting = profile?.full_name ? `Welcome back, ${profile.full_name.split(' ')[0]}!` : 'Welcome back!';

  const statCards = [
    { label: 'Total Clients', value: stats.totalClients, icon: Users, color: 'bg-blue-100 text-blue-600', href: '/clients' },
    { label: 'Total Content', value: stats.totalContent, icon: Image, color: 'bg-purple-100 text-purple-600', href: '/content' },
    { label: 'Scheduled Posts', value: stats.scheduledPosts, icon: Calendar, color: 'bg-green-100 text-green-600', href: '/calendar' },
    { label: 'Reports Generated', value: stats.totalReports, icon: BarChart3, color: 'bg-orange-100 text-orange-600', href: '/reports' },
  ];

  if (loading) {
    return (
      <div>
        <TopBar title="Dashboard" profile={profile} />
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <TopBar title="Dashboard" profile={profile} />
      <div className="p-6 space-y-8">
        {/* Greeting */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-6 text-white">
          <h2 className="text-2xl font-bold mb-1">{greeting}</h2>
          <p className="text-blue-100">Here&apos;s an overview of your ContentFlow workspace.</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <Link key={card.label} href={card.href}>
              <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl ${card.color} flex items-center justify-center`}>
                    <card.icon className="w-5 h-5" />
                  </div>
                  <TrendingUp className="w-4 h-4 text-gray-400" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{card.value}</div>
                <div className="text-sm text-gray-500">{card.label}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions + Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {[
                { label: 'Add new client', href: '/clients', color: 'bg-blue-600' },
                { label: 'Upload content', href: '/content', color: 'bg-purple-600' },
                { label: 'View calendar', href: '/calendar', color: 'bg-green-600' },
                { label: 'Generate report', href: '/reports', color: 'bg-orange-600' },
              ].map((action) => (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 ${action.color} rounded-lg flex items-center justify-center`}>
                      <Plus className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-gray-700">{action.label}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </Link>
              ))}
            </div>
          </div>

          {/* Recent Content */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Recent Content</h3>
              <Link href="/content" className="text-sm text-blue-600 hover:underline">View all</Link>
            </div>
            {recentContent.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <Image className="w-8 h-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No content yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentContent.map((item) => (
                  <Link key={item.id} href={`/content/${item.id}`}>
                    <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {(item.clients as { business_name?: string } | undefined)?.business_name || 'No client'}
                        </p>
                        <p className="text-xs text-gray-500 truncate">{item.caption || item.notes || 'No caption'}</p>
                      </div>
                      <div className="flex items-center gap-2 ml-3">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                          item.status === 'Draft' ? 'bg-gray-100 text-gray-600' :
                          item.status === 'Needs Edit' ? 'bg-yellow-100 text-yellow-700' :
                          item.status === 'Approved' ? 'bg-green-100 text-green-700' :
                          item.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {item.status}
                        </span>
                        <span className="text-xs text-gray-400">{formatDate(item.created_at)}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

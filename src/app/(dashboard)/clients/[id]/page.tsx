'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Globe, Instagram, Facebook, Edit2, Plus, Image, BarChart3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Client, ContentItem, Report } from '@/types';
import TopBar from '@/components/layout/TopBar';
import Modal from '@/components/ui/Modal';
import ClientForm from '@/components/clients/ClientForm';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatDate, getStatusColor, getMonthName } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const [client, setClient] = useState<Client | null>(null);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    const supabase = createClient();
    const [clientRes, contentRes, reportsRes] = await Promise.all([
      supabase.from('clients').select('*').eq('id', id).single(),
      supabase.from('content_items').select('*').eq('client_id', id).order('created_at', { ascending: false }).limit(10),
      supabase.from('reports').select('*').eq('client_id', id).order('year', { ascending: false }).order('month', { ascending: false }),
    ]);

    if (clientRes.error || !clientRes.data) {
      toast.error('Client not found');
      router.push('/clients');
      return;
    }

    setClient(clientRes.data);
    setContent(contentRes.data || []);
    setReports(reportsRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleUpdate = async (data: Partial<Client>) => {
    setSubmitting(true);
    const supabase = createClient();
    const { error } = await supabase.from('clients').update({ ...data, updated_at: new Date().toISOString() }).eq('id', id);
    if (error) {
      toast.error('Failed to update client');
    } else {
      toast.success('Client updated!');
      setEditModalOpen(false);
      fetchData();
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div>
        <TopBar title="Client" profile={profile} />
        <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
      </div>
    );
  }

  if (!client) return null;

  return (
    <div>
      <TopBar title={client.business_name} profile={profile} />
      <div className="p-6 space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/clients" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> Back to clients
          </Link>
        </div>

        {/* Client header */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{client.business_name}</h2>
              {client.industry && <p className="text-gray-500 mt-1">{client.industry}</p>}
            </div>
            <Button size="sm" variant="outline" onClick={() => setEditModalOpen(true)}>
              <Edit2 className="w-4 h-4" /> Edit
            </Button>
          </div>

          <div className="flex flex-wrap gap-4 mt-4">
            {client.website && (
              <a href={client.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-blue-600 hover:underline">
                <Globe className="w-4 h-4" /> {client.website}
              </a>
            )}
            {client.instagram_handle && (
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Instagram className="w-4 h-4" /> {client.instagram_handle}
              </span>
            )}
            {client.facebook_page && (
              <span className="flex items-center gap-1.5 text-sm text-gray-600">
                <Facebook className="w-4 h-4" /> {client.facebook_page}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-gray-100">
            {client.brand_voice && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Brand Voice</p>
                <p className="text-sm text-gray-700">{client.brand_voice}</p>
              </div>
            )}
            {client.target_audience && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Target Audience</p>
                <p className="text-sm text-gray-700">{client.target_audience}</p>
              </div>
            )}
            {client.monthly_goal && (
              <div>
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Monthly Goal</p>
                <p className="text-sm text-gray-700">{client.monthly_goal}</p>
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Recent Content</h3>
            <Link href={`/content?client=${id}`}>
              <Button size="sm" variant="outline">
                <Plus className="w-4 h-4" /> Add Content
              </Button>
            </Link>
          </div>
          {content.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <Image className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No content yet for this client</p>
            </div>
          ) : (
            <div className="space-y-2">
              {content.map((item) => (
                <Link key={item.id} href={`/content/${item.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-gray-900 truncate">{item.caption || item.notes || 'No caption'}</p>
                      <p className="text-xs text-gray-400">{formatDate(item.created_at)}</p>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ml-3 ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Reports */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Reports</h3>
            <Link href={`/reports?client=${id}`}>
              <Button size="sm" variant="outline">
                <Plus className="w-4 h-4" /> New Report
              </Button>
            </Link>
          </div>
          {reports.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <BarChart3 className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No reports yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {reports.map((report) => (
                <Link key={report.id} href={`/reports/${report.id}`}>
                  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-100 hover:bg-gray-50">
                    <p className="text-sm font-medium text-gray-900">
                      {getMonthName(report.month)} {report.year}
                    </p>
                    <div className="flex items-center gap-2">
                      {report.ai_summary && (
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">AI Generated</span>
                      )}
                      <span className="text-xs text-gray-400">{formatDate(report.created_at)}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal isOpen={editModalOpen} onClose={() => setEditModalOpen(false)} title="Edit Client" size="lg">
        <ClientForm
          initial={client}
          onSubmit={handleUpdate}
          onCancel={() => setEditModalOpen(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  );
}

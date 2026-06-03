'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Save, Trash2, Sparkles } from 'lucide-react';
import { createClient as createSupabaseClient } from '@/lib/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { ContentItem, ContentStatus, ContentPlatform, Client } from '@/types';
import TopBar from '@/components/layout/TopBar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import AICaptionGenerator from '@/components/content/AICaptionGenerator';
import ContentUpload from '@/components/content/ContentUpload';
import { getStatusColor, getPlatformColor, formatDateTime } from '@/lib/utils';
import toast from 'react-hot-toast';

const STATUSES: ContentStatus[] = ['Draft', 'Needs Edit', 'Approved', 'Scheduled', 'Posted'];
const PLATFORMS: ContentPlatform[] = ['Instagram', 'Facebook', 'TikTok', 'LinkedIn'];

export default function ContentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const [item, setItem] = useState<ContentItem | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    caption: '',
    hook: '',
    cta: '',
    hashtags: '',
    notes: '',
    status: 'Draft' as ContentStatus,
    platform: '' as ContentPlatform | '',
    scheduled_date: '',
    file_url: '',
    file_type: '',
  });

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createSupabaseClient();
      const { data, error } = await supabase
        .from('content_items')
        .select('*, clients(*)')
        .eq('id', id)
        .single();

      if (error || !data) {
        toast.error('Content not found');
        router.push('/content');
        return;
      }

      setItem(data);
      setClient((data.clients as Client) || null);
      setForm({
        caption: data.caption || '',
        hook: data.hook || '',
        cta: data.cta || '',
        hashtags: data.hashtags || '',
        notes: data.notes || '',
        status: data.status,
        platform: data.platform || '',
        scheduled_date: data.scheduled_date ? data.scheduled_date.slice(0, 16) : '',
        file_url: data.file_url || '',
        file_type: data.file_type || '',
      });
      setLoading(false);
    };

    fetchData();
  }, [id, router]);

  const handleSave = async () => {
    setSaving(true);
    const supabase = createSupabaseClient();
    const { error } = await supabase
      .from('content_items')
      .update({
        ...form,
        platform: form.platform || null,
        scheduled_date: form.scheduled_date || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', id);

    if (error) {
      toast.error('Failed to save');
    } else {
      toast.success('Saved!');
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this content item?')) return;
    const supabase = createSupabaseClient();
    await supabase.from('content_items').delete().eq('id', id);
    toast.success('Deleted');
    router.push('/content');
  };

  if (loading) {
    return (
      <div>
        <TopBar title="Content" profile={profile} />
        <div className="flex items-center justify-center h-64"><LoadingSpinner size="lg" /></div>
      </div>
    );
  }

  if (!item) return null;

  const isImage = (form.file_type || item.file_type || '').startsWith('image/');

  return (
    <div>
      <TopBar title="Edit Content" profile={profile} />
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/content" className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
            <ArrowLeft className="w-4 h-4" /> Back
          </Link>
          <div className="flex gap-3">
            <Button variant="danger" size="sm" onClick={handleDelete}>
              <Trash2 className="w-4 h-4" /> Delete
            </Button>
            <Button size="sm" onClick={handleSave} loading={saving}>
              <Save className="w-4 h-4" /> Save
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: media + badges */}
          <div className="space-y-4">
            <ContentUpload
              onUpload={(url, type) => setForm((f) => ({ ...f, file_url: url, file_type: type }))}
              currentUrl={form.file_url}
            />

            <div className="flex flex-wrap gap-2">
              <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(item.status)}`}>{item.status}</span>
              {item.platform && (
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getPlatformColor(item.platform)}`}>{item.platform}</span>
              )}
            </div>

            <div className="text-xs text-gray-400">
              <p>Created: {formatDateTime(item.created_at)}</p>
              <p>Updated: {formatDateTime(item.updated_at)}</p>
              {client && <p>Client: <Link href={`/clients/${client.id}`} className="text-blue-600 hover:underline">{client.business_name}</Link></p>}
            </div>
          </div>

          {/* Right: form */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Brief</label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Content notes..."
              />
            </div>

            {/* AI Generator */}
            {client && (
              <AICaptionGenerator
                client={client}
                notes={form.notes}
                onSelect={({ caption, hook, cta, hashtags }) =>
                  setForm((f) => ({ ...f, caption, hook, cta, hashtags }))
                }
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
              <textarea
                value={form.caption}
                onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Post caption..."
              />
            </div>

            <Input label="Hook" value={form.hook} onChange={(e) => setForm((f) => ({ ...f, hook: e.target.value }))} placeholder="Opening hook..." />
            <Input label="CTA" value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} placeholder="Call to action..." />
            <Input label="Hashtags" value={form.hashtags} onChange={(e) => setForm((f) => ({ ...f, hashtags: e.target.value }))} placeholder="#tag1 #tag2..." />

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as ContentStatus }))}
                  className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                <select
                  value={form.platform}
                  onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value as ContentPlatform | '' }))}
                  className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select</option>
                  {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <Input
                label="Scheduled"
                type="datetime-local"
                value={form.scheduled_date}
                onChange={(e) => setForm((f) => ({ ...f, scheduled_date: e.target.value }))}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

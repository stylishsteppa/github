'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Image, Plus } from 'lucide-react';
import { useContent } from '@/hooks/useContent';
import { useClients } from '@/hooks/useClients';
import { useAuth } from '@/hooks/useAuth';
import { ContentItem, ContentStatus, ContentPlatform } from '@/types';
import TopBar from '@/components/layout/TopBar';
import ContentCard from '@/components/content/ContentCard';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ContentUpload from '@/components/content/ContentUpload';
import AICaptionGenerator from '@/components/content/AICaptionGenerator';
import Input from '@/components/ui/Input';
import { Client } from '@/types';

const STATUSES: ContentStatus[] = ['Draft', 'Needs Edit', 'Approved', 'Scheduled', 'Posted'];
const PLATFORMS: ContentPlatform[] = ['Instagram', 'Facebook', 'TikTok', 'LinkedIn'];

export default function ContentPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64"><div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" /></div>}>
      <ContentPageInner />
    </Suspense>
  );
}

function ContentPageInner() {
  const searchParams = useSearchParams();
  const defaultClientId = searchParams.get('client') || '';
  const { profile } = useAuth();
  const { content, loading, createContent, deleteContent } = useContent();
  const { clients } = useClients();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterClient, setFilterClient] = useState<string>('all');
  const [form, setForm] = useState({
    client_id: defaultClientId,
    notes: '',
    caption: '',
    hook: '',
    cta: '',
    hashtags: '',
    status: 'Draft' as ContentStatus,
    platform: '' as ContentPlatform | '',
    scheduled_date: '',
    file_url: '',
    file_type: '',
  });

  useEffect(() => {
    if (defaultClientId) setFilterClient(defaultClientId);
  }, [defaultClientId]);

  const selectedClient = clients.find((c) => c.id === form.client_id);

  const filteredContent = content.filter((item) => {
    if (filterStatus !== 'all' && item.status !== filterStatus) return false;
    if (filterClient !== 'all' && item.client_id !== filterClient) return false;
    return true;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client_id) return;
    setSubmitting(true);
    await createContent({
      ...form,
      platform: form.platform || null,
      scheduled_date: form.scheduled_date || null,
      file_url: form.file_url || null,
      file_type: form.file_type || null,
    } as Partial<ContentItem>);
    setModalOpen(false);
    setForm({ client_id: '', notes: '', caption: '', hook: '', cta: '', hashtags: '', status: 'Draft', platform: '', scheduled_date: '', file_url: '', file_type: '' });
    setSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this content item?')) return;
    await deleteContent(id);
  };

  return (
    <div>
      <TopBar title="Content" profile={profile} />
      <div className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          {/* Filters */}
          <div className="flex flex-wrap gap-3">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={filterClient}
              onChange={(e) => setFilterClient(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All clients</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.business_name}</option>)}
            </select>
          </div>
          <Button onClick={() => setModalOpen(true)} size="sm">
            <Plus className="w-4 h-4" /> Add Content
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48"><LoadingSpinner size="lg" /></div>
        ) : filteredContent.length === 0 ? (
          <EmptyState
            icon={Image}
            title="No content yet"
            description="Upload your first piece of content and use AI to generate captions."
            action={{ label: 'Add content', onClick: () => setModalOpen(true) }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredContent.map((item) => (
              <ContentCard key={item.id} item={item} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Content" size="xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Client select */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
            <select
              required
              value={form.client_id}
              onChange={(e) => setForm((f) => ({ ...f, client_id: e.target.value }))}
              className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a client...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.business_name}</option>)}
            </select>
          </div>

          {/* File upload */}
          <ContentUpload
            onUpload={(url, type) => setForm((f) => ({ ...f, file_url: url, file_type: type }))}
            currentUrl={form.file_url}
          />

          {/* Notes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes / Brief</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Describe this content..."
            />
          </div>

          {/* AI Generator */}
          {selectedClient && (
            <AICaptionGenerator
              client={selectedClient as Client}
              notes={form.notes}
              onSelect={({ caption, hook, cta, hashtags }) =>
                setForm((f) => ({ ...f, caption, hook, cta, hashtags }))
              }
            />
          )}

          {/* Caption, hook, CTA, hashtags */}
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Caption</label>
              <textarea
                value={form.caption}
                onChange={(e) => setForm((f) => ({ ...f, caption: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Post caption..."
              />
            </div>
            <Input label="Hook" value={form.hook} onChange={(e) => setForm((f) => ({ ...f, hook: e.target.value }))} placeholder="Opening hook..." />
            <Input label="CTA" value={form.cta} onChange={(e) => setForm((f) => ({ ...f, cta: e.target.value }))} placeholder="Call to action..." />
            <Input label="Hashtags" value={form.hashtags} onChange={(e) => setForm((f) => ({ ...f, hashtags: e.target.value }))} placeholder="#tag1 #tag2..." />
          </div>

          {/* Status, Platform, Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                <option value="">Select platform</option>
                {PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <Input
              label="Scheduled Date"
              type="datetime-local"
              value={form.scheduled_date}
              onChange={(e) => setForm((f) => ({ ...f, scheduled_date: e.target.value }))}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Create Content</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}


'use client';

import { useState } from 'react';
import { Client } from '@/types';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface ClientFormProps {
  initial?: Partial<Client>;
  onSubmit: (data: Partial<Client>) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export default function ClientForm({ initial, onSubmit, onCancel, loading }: ClientFormProps) {
  const [form, setForm] = useState({
    business_name: initial?.business_name || '',
    industry: initial?.industry || '',
    website: initial?.website || '',
    instagram_handle: initial?.instagram_handle || '',
    facebook_page: initial?.facebook_page || '',
    tiktok_handle: initial?.tiktok_handle || '',
    linkedin_page: initial?.linkedin_page || '',
    brand_voice: initial?.brand_voice || '',
    target_audience: initial?.target_audience || '',
    monthly_goal: initial?.monthly_goal || '',
  });

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(form);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Business Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Business Name *"
            required
            value={form.business_name}
            onChange={set('business_name')}
            placeholder="Acme Corp"
          />
          <Input
            label="Industry"
            value={form.industry}
            onChange={set('industry')}
            placeholder="E-commerce, Restaurant..."
          />
          <Input
            label="Website"
            type="url"
            value={form.website}
            onChange={set('website')}
            placeholder="https://example.com"
          />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Social Handles</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Instagram Handle" value={form.instagram_handle} onChange={set('instagram_handle')} placeholder="@handle" />
          <Input label="Facebook Page" value={form.facebook_page} onChange={set('facebook_page')} placeholder="Page name or URL" />
          <Input label="TikTok Handle" value={form.tiktok_handle} onChange={set('tiktok_handle')} placeholder="@handle" />
          <Input label="LinkedIn Page" value={form.linkedin_page} onChange={set('linkedin_page')} placeholder="Company URL" />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide mb-4">Brand Strategy</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Brand Voice</label>
            <textarea
              value={form.brand_voice}
              onChange={set('brand_voice')}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Friendly, professional, witty..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Target Audience</label>
            <textarea
              value={form.target_audience}
              onChange={set('target_audience')}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Women 25-40, interested in fitness..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Goal</label>
            <textarea
              value={form.monthly_goal}
              onChange={set('monthly_goal')}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Increase followers by 10%, drive traffic to website..."
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button variant="outline" type="button" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>{initial?.id ? 'Update Client' : 'Create Client'}</Button>
      </div>
    </form>
  );
}

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { createClient } from '@/lib/supabase/client';
import TopBar from '@/components/layout/TopBar';
import Sidebar from '@/components/layout/Sidebar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { profile, user } = useAuth();
  const [fullName, setFullName] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [saving, setSaving] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setOpenaiKey(profile.openai_api_key || '');
    }
  }, [profile]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const supabase = createClient();
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, openai_api_key: openaiKey || null })
      .eq('id', user?.id);

    if (error) {
      toast.error('Failed to save settings');
    } else {
      toast.success('Settings saved!');
    }
    setSaving(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50">
      <Sidebar mobileOpen={mobileMenuOpen} onMobileClose={() => setMobileMenuOpen(false)} />
      <main className="flex-1 overflow-y-auto">
        <TopBar title="Settings" profile={profile} onMenuClick={() => setMobileMenuOpen(true)} />
        <div className="p-6 max-w-2xl mx-auto space-y-6">
          {/* Profile */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Profile</h2>
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Your name"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm text-gray-500 bg-gray-50"
                />
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
              </div>
              <Button type="submit" loading={saving}>Save Profile</Button>
            </form>
          </div>

          {/* OpenAI API Key */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">OpenAI API Key</h2>
            <p className="text-sm text-gray-500 mb-6">
              Your OpenAI API key is used for generating captions and reports. It is stored encrypted in the database.
              If not set, the app will use the server-side API key (if configured).
            </p>
            <form onSubmit={handleSave} className="space-y-4">
              <Input
                label="OpenAI API Key"
                type="password"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="sk-..."
                helperText="Get your API key at platform.openai.com"
              />
              <Button type="submit" loading={saving}>Save API Key</Button>
            </form>
          </div>

          {/* Danger zone */}
          <div className="bg-white rounded-xl border border-red-200 p-6">
            <h2 className="text-lg font-semibold text-red-700 mb-2">Danger Zone</h2>
            <p className="text-sm text-gray-500 mb-4">These actions are irreversible. Please be certain.</p>
            <Button variant="danger" onClick={() => toast.error('Contact support to delete your account')}>
              Delete Account
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}

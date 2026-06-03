'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { ContentItem } from '@/types';
import toast from 'react-hot-toast';

export function useContent(clientId?: string) {
  const [content, setContent] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchContent = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    let query = supabase
      .from('content_items')
      .select('*, clients(business_name)')
      .order('created_at', { ascending: false });

    if (clientId) {
      query = query.eq('client_id', clientId);
    }

    const { data, error } = await query;

    if (error) {
      toast.error('Failed to load content');
    } else {
      setContent(data || []);
    }
    setLoading(false);
  }, [clientId]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const createContent = async (data: Partial<ContentItem>) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: newItem, error } = await supabase
      .from('content_items')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();

    if (error) {
      toast.error('Failed to create content');
      return null;
    }

    toast.success('Content created!');
    await fetchContent();
    return newItem;
  };

  const updateContent = async (id: string, data: Partial<ContentItem>) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('content_items')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update content');
      return false;
    }

    toast.success('Content updated!');
    await fetchContent();
    return true;
  };

  const deleteContent = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('content_items').delete().eq('id', id);

    if (error) {
      toast.error('Failed to delete content');
      return false;
    }

    toast.success('Content deleted');
    await fetchContent();
    return true;
  };

  return { content, loading, refetch: fetchContent, createContent, updateContent, deleteContent };
}

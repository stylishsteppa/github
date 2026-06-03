'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Client } from '@/types';
import toast from 'react-hot-toast';

export function useClients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClients = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast.error('Failed to load clients');
    } else {
      setClients(data || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const createClient_ = async (data: Partial<Client>) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: newClient, error } = await supabase
      .from('clients')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();

    if (error) {
      toast.error('Failed to create client');
      return null;
    }

    toast.success('Client created!');
    await fetchClients();
    return newClient;
  };

  const updateClient = async (id: string, data: Partial<Client>) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('clients')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update client');
      return false;
    }

    toast.success('Client updated!');
    await fetchClients();
    return true;
  };

  const deleteClient = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('clients').delete().eq('id', id);

    if (error) {
      toast.error('Failed to delete client');
      return false;
    }

    toast.success('Client deleted');
    await fetchClients();
    return true;
  };

  return { clients, loading, refetch: fetchClients, createClient: createClient_, updateClient, deleteClient };
}

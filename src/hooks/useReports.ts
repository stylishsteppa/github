'use client';

import { useEffect, useState, useCallback } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Report } from '@/types';
import toast from 'react-hot-toast';

export function useReports(clientId?: string) {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    const supabase = createClient();
    let query = supabase
      .from('reports')
      .select('*, clients(business_name), report_metrics(*)')
      .order('year', { ascending: false })
      .order('month', { ascending: false });

    if (clientId) {
      query = query.eq('client_id', clientId);
    }

    const { data, error } = await query;

    if (error) {
      toast.error('Failed to load reports');
    } else {
      setReports(data || []);
    }
    setLoading(false);
  }, [clientId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  const createReport = async (data: Partial<Report>) => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: newReport, error } = await supabase
      .from('reports')
      .insert({ ...data, user_id: user.id })
      .select()
      .single();

    if (error) {
      toast.error('Failed to create report');
      return null;
    }

    await fetchReports();
    return newReport;
  };

  const updateReport = async (id: string, data: Partial<Report>) => {
    const supabase = createClient();
    const { error } = await supabase
      .from('reports')
      .update({ ...data, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      toast.error('Failed to update report');
      return false;
    }

    await fetchReports();
    return true;
  };

  const deleteReport = async (id: string) => {
    const supabase = createClient();
    const { error } = await supabase.from('reports').delete().eq('id', id);

    if (error) {
      toast.error('Failed to delete report');
      return false;
    }

    toast.success('Report deleted');
    await fetchReports();
    return true;
  };

  return { reports, loading, refetch: fetchReports, createReport, updateReport, deleteReport };
}

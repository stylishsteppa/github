'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BarChart3, Plus } from 'lucide-react';
import { useReports } from '@/hooks/useReports';
import { useClients } from '@/hooks/useClients';
import { useAuth } from '@/hooks/useAuth';
import { Report } from '@/types';
import TopBar from '@/components/layout/TopBar';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { getMonthName, formatDate } from '@/lib/utils';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: getMonthName(i + 1) }));
const YEARS = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

export default function ReportsPage() {
  const { profile } = useAuth();
  const { reports, loading, refetch } = useReports();
  const { clients } = useClients();
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    client_id: '',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.client_id) return;
    setSubmitting(true);

    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Check if report already exists
      const { data: existing } = await supabase
        .from('reports')
        .select('id')
        .eq('client_id', form.client_id)
        .eq('month', form.month)
        .eq('year', form.year)
        .single();

      if (existing) {
        toast.error('A report for this client and month already exists');
        setSubmitting(false);
        return;
      }

      const { data: newReport, error } = await supabase
        .from('reports')
        .insert({ ...form, user_id: user.id })
        .select()
        .single();

      if (error) throw error;

      // Create empty metrics row
      await supabase.from('report_metrics').insert({ report_id: newReport.id });

      toast.success('Report created!');
      setModalOpen(false);
      refetch();
    } catch {
      toast.error('Failed to create report');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <TopBar title="Reports" profile={profile} />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <p className="text-gray-500 text-sm">{reports.length} report{reports.length !== 1 ? 's' : ''}</p>
          <Button onClick={() => setModalOpen(true)} size="sm">
            <Plus className="w-4 h-4" /> New Report
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-48"><LoadingSpinner size="lg" /></div>
        ) : reports.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No reports yet"
            description="Create your first monthly performance report and let AI analyze your metrics."
            action={{ label: 'Create report', onClick: () => setModalOpen(true) }}
          />
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <ReportRow key={report.id} report={report} />
            ))}
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Report">
        <form onSubmit={handleCreate} className="space-y-4">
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
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
              <select
                value={form.month}
                onChange={(e) => setForm((f) => ({ ...f, month: parseInt(e.target.value) }))}
                className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {MONTHS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <select
                value={form.year}
                onChange={(e) => setForm((f) => ({ ...f, year: parseInt(e.target.value) }))}
                className="w-full text-sm border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {YEARS.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" loading={submitting}>Create Report</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function ReportRow({ report }: { report: Report }) {
  const clientName = (report.clients as { business_name?: string } | undefined)?.business_name || 'Unknown client';
  return (
    <Link href={`/reports/${report.id}`}>
      <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow flex items-center justify-between">
        <div>
          <p className="font-semibold text-gray-900">{getMonthName(report.month)} {report.year}</p>
          <p className="text-sm text-gray-500">{clientName}</p>
        </div>
        <div className="flex items-center gap-3">
          {report.ai_summary ? (
            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">AI Generated</span>
          ) : (
            <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded-full font-medium">Awaiting AI</span>
          )}
          <span className="text-xs text-gray-400">{formatDate(report.created_at)}</span>
        </div>
      </div>
    </Link>
  );
}

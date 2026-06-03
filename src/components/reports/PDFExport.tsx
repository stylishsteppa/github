'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { Report, ReportMetrics } from '@/types';
import { exportReportToPDF } from '@/lib/pdf';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

interface PDFExportProps {
  report: Report;
  metrics?: ReportMetrics;
  clientName: string;
}

export default function PDFExport({ report, metrics, clientName }: PDFExportProps) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      await exportReportToPDF(report, metrics, clientName);
      toast.success('PDF downloaded!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to export PDF');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button onClick={handleExport} loading={loading} variant="outline" size="sm">
      <Download className="w-4 h-4" />
      Export PDF
    </Button>
  );
}

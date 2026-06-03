import { Report, ReportMetrics } from '@/types';
import { getMonthName } from '@/lib/utils';

export async function exportReportToPDF(report: Report, metrics: ReportMetrics | undefined, clientName: string): Promise<void> {
  const { default: jsPDF } = await import('jspdf');

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  const contentWidth = pageWidth - margin * 2;
  let y = margin;

  const checkPageBreak = (height: number) => {
    if (y + height > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const addHeading = (text: string, size: number, color: [number, number, number]) => {
    checkPageBreak(size + 6);
    doc.setFontSize(size);
    doc.setTextColor(...color);
    doc.setFont('helvetica', 'bold');
    doc.text(text, margin, y);
    y += size / 2 + 4;
  };

  const addParagraph = (text: string) => {
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.setFont('helvetica', 'normal');
    const lines = doc.splitTextToSize(text, contentWidth);
    checkPageBreak(lines.length * 5 + 4);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 4;
  };

  const addMetricRow = (label: string, value: string) => {
    checkPageBreak(8);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(label + ':', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    doc.text(value, margin + 60, y);
    y += 8;
  };

  // Header block
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, pageWidth, 50, 'F');
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(255, 255, 255);
  doc.text('Monthly Performance Report', margin, 22);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  doc.text(`${clientName} · ${getMonthName(report.month)} ${report.year}`, margin, 35);
  y = 65;

  // Metrics
  if (metrics) {
    const followerGrowth = metrics.followers_end - metrics.followers_start;
    const totalEng = metrics.likes + metrics.comments + metrics.shares + metrics.saves;
    const engRate = metrics.reach > 0 ? ((totalEng / metrics.reach) * 100).toFixed(2) : '0';

    addHeading('Performance Metrics', 14, [37, 99, 235]);
    addMetricRow('Followers', `${metrics.followers_start.toLocaleString()} → ${metrics.followers_end.toLocaleString()} (${followerGrowth >= 0 ? '+' : ''}${followerGrowth})`);
    addMetricRow('Total Reach', metrics.reach.toLocaleString());
    addMetricRow('Total Impressions', metrics.impressions.toLocaleString());
    addMetricRow('Engagement Rate', `${engRate}%`);
    addMetricRow('Likes', metrics.likes.toLocaleString());
    addMetricRow('Comments', metrics.comments.toLocaleString());
    addMetricRow('Shares', metrics.shares.toLocaleString());
    addMetricRow('Saves', metrics.saves.toLocaleString());
    addMetricRow('Link Clicks', metrics.link_clicks.toLocaleString());
    addMetricRow('Leads', metrics.leads.toLocaleString());
    addMetricRow('Sales', metrics.sales.toLocaleString());
    if (metrics.top_post_title) {
      addMetricRow('Top Post', metrics.top_post_title);
    }
    y += 4;
  }

  const sections: Array<{ title: string; content: string | null }> = [
    { title: 'Executive Summary', content: report.ai_summary },
    { title: 'What Worked', content: report.what_worked },
    { title: 'Areas for Improvement', content: report.what_didnt_work },
    { title: 'Best Performing Content', content: report.best_performing_content },
    { title: 'Audience Insights', content: report.audience_insights },
    { title: 'Recommendations for Next Month', content: report.recommendations },
    { title: 'Content Ideas for Next Month', content: report.content_ideas },
  ];

  sections.forEach(({ title, content }) => {
    if (!content) return;
    y += 4;
    addHeading(title, 14, [37, 99, 235]);
    addParagraph(content);
  });

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `ContentFlow AI · ${clientName} · ${getMonthName(report.month)} ${report.year} · Page ${i} of ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: 'center' }
    );
  }

  doc.save(`${clientName}-${getMonthName(report.month)}-${report.year}-report.pdf`);
}

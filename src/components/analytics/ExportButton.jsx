import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, FileText, FileSpreadsheet, Image } from 'lucide-react';
import { useLanguage } from '@/components/i18n/LanguageProvider';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function ExportButton({ logs, kpis, filteredLogs }) {
  const { t } = useLanguage();
  const [exporting, setExporting] = useState(false);

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Mode', 'Email', 'SOP', 'Action', 'Confidence', 'Send Decision', 'Status'];
    const rows = filteredLogs.map(log => [
      new Date(log.created_date).toLocaleString('de-DE'),
      log.mode,
      log.input_snapshot?.from_email || '',
      log.sop_selected_id || 'N/A',
      log.action_selected || 'N/A',
      ((log.confidence || 0) * 100).toFixed(1) + '%',
      log.send_decision || 'N/A',
      log.execution_status || 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `analytics_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  };

  const exportToPDF = async () => {
    setExporting(true);
    try {
      const doc = new jsPDF();
      
      // Title
      doc.setFontSize(20);
      doc.text('Analytics Report', 20, 20);
      
      // Date
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleDateString('de-DE')}`, 20, 30);
      
      // KPIs
      doc.setFontSize(14);
      doc.text('Key Performance Indicators', 20, 45);
      doc.setFontSize(10);
      let y = 55;
      
      doc.text(`Auto-Send Rate: ${kpis.autoSendRate.toFixed(1)}%`, 20, y);
      y += 8;
      doc.text(`SOP Coverage: ${kpis.sopCoverage.toFixed(1)}%`, 20, y);
      y += 8;
      doc.text(`Average Confidence: ${kpis.avgConfidence.toFixed(1)}%`, 20, y);
      y += 8;
      doc.text(`Total Emails: ${kpis.total}`, 20, y);
      y += 8;
      doc.text(`Needs SOP: ${kpis.needsSOPCount}`, 20, y);
      y += 8;
      doc.text(`Needs Human: ${kpis.needsHumanCount}`, 20, y);
      
      // Summary
      y += 15;
      doc.setFontSize(14);
      doc.text('Log Summary', 20, y);
      y += 10;
      doc.setFontSize(10);
      
      filteredLogs.slice(0, 20).forEach((log, idx) => {
        if (y > 270) {
          doc.addPage();
          y = 20;
        }
        
        doc.text(
          `${idx + 1}. ${log.input_snapshot?.from_email || 'N/A'} - ${log.action_selected || 'N/A'} (${((log.confidence || 0) * 100).toFixed(0)}%)`,
          20,
          y
        );
        y += 7;
      });
      
      doc.save(`analytics_report_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('PDF export error:', error);
    } finally {
      setExporting(false);
    }
  };

  const exportCharts = async () => {
    setExporting(true);
    try {
      const doc = new jsPDF();
      const charts = document.querySelectorAll('.recharts-wrapper');
      
      doc.setFontSize(20);
      doc.text('Analytics Charts', 20, 20);
      
      let pageY = 40;
      
      for (let i = 0; i < Math.min(charts.length, 3); i++) {
        const canvas = await html2canvas(charts[i]);
        const imgData = canvas.toDataURL('image/png');
        
        if (i > 0) {
          doc.addPage();
          pageY = 20;
        }
        
        doc.addImage(imgData, 'PNG', 10, pageY, 190, 100);
      }
      
      doc.save(`analytics_charts_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Chart export error:', error);
    } finally {
      setExporting(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={exporting}>
          <Download className="w-4 h-4 mr-2" />
          {exporting ? 'Exportiere...' : t.analytics.exportData}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={exportToCSV}>
          <FileSpreadsheet className="w-4 h-4 mr-2" />
          {t.analytics.exportCSV}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportToPDF}>
          <FileText className="w-4 h-4 mr-2" />
          {t.analytics.exportPDF}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={exportCharts}>
          <Image className="w-4 h-4 mr-2" />
          {t.analytics.exportCharts}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
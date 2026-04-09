import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import { jsPDF } from 'npm:jspdf@2.5.2';
import { startOfDay, subDays, format, endOfDay } from 'npm:date-fns@3.6.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { schedule_id } = await req.json();
    
    // Get the schedule
    const schedule = await base44.entities.ReportSchedule.get(schedule_id);
    if (!schedule) {
      return Response.json({ error: 'Schedule not found' }, { status: 404 });
    }

    // Get user's emails
    const userEmails = await base44.entities.EmailMessage.filter({ created_by: user.email });
    const emailIds = userEmails.map(e => e.id);

    // Get logs
    const allLogs = await base44.entities.AIDecisionLog.list('-created_date', 1000);
    const logs = allLogs.filter(log => emailIds.includes(log.email_message_id));

    // Filter by time range
    const daysAgo = parseInt(schedule.time_range);
    const cutoff = startOfDay(subDays(new Date(), daysAgo));
    const filteredLogs = logs.filter(log => new Date(log.created_date) >= cutoff);
    const liveLogs = filteredLogs.filter(l => l.mode === 'Live');

    // Calculate KPIs
    const totalLive = liveLogs.length;
    const autoSendAllowed = liveLogs.filter(l => l.send_decision === 'AutoSendAllowed').length;
    const needsSOP = liveLogs.filter(l => l.send_decision === 'NeedsSOP').length;
    const needsHuman = liveLogs.filter(l => l.send_decision === 'NeedsHuman').length;
    const withSOP = liveLogs.filter(l => l.sop_selected_id).length;
    const avgConfidence = liveLogs.length > 0
      ? liveLogs.reduce((sum, l) => sum + (l.confidence || 0), 0) / liveLogs.length
      : 0;

    const kpis = {
      total: totalLive,
      autoSendRate: totalLive > 0 ? (autoSendAllowed / totalLive) * 100 : 0,
      sopCoverage: totalLive > 0 ? (withSOP / totalLive) * 100 : 0,
      needsSOPCount: needsSOP,
      needsHumanCount: needsHuman,
      avgConfidence: avgConfidence * 100,
    };

    // Generate PDF
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(24);
    doc.text('Analytics Report', 20, 25);
    
    // Date range
    doc.setFontSize(12);
    doc.text(`Zeitraum: Letzte ${schedule.time_range} Tage`, 20, 35);
    doc.text(`Erstellt: ${format(new Date(), 'dd.MM.yyyy HH:mm')}`, 20, 42);
    
    // KPIs Section
    doc.setFontSize(16);
    doc.text('Key Performance Indicators', 20, 60);
    
    doc.setFontSize(12);
    let y = 70;
    
    const kpiData = [
      { label: 'Gesamt E-Mails (Live)', value: kpis.total },
      { label: 'Auto-Send Rate', value: `${kpis.autoSendRate.toFixed(1)}%` },
      { label: 'SOP-Abdeckung', value: `${kpis.sopCoverage.toFixed(1)}%` },
      { label: 'Durchschnittliche Konfidenz', value: `${kpis.avgConfidence.toFixed(1)}%` },
      { label: 'Braucht SOP', value: kpis.needsSOPCount },
      { label: 'Braucht menschliche Überprüfung', value: kpis.needsHumanCount },
    ];

    kpiData.forEach((kpi, idx) => {
      doc.setFont(undefined, 'bold');
      doc.text(kpi.label + ':', 25, y);
      doc.setFont(undefined, 'normal');
      doc.text(String(kpi.value), 120, y);
      y += 8;
    });

    // Action Distribution
    y += 10;
    doc.setFontSize(16);
    doc.text('Aktionsverteilung', 20, y);
    y += 10;
    
    const actionCounts = {};
    liveLogs.forEach(log => {
      const action = log.action_selected || 'NoAction';
      actionCounts[action] = (actionCounts[action] || 0) + 1;
    });

    doc.setFontSize(12);
    Object.entries(actionCounts).forEach(([action, count]) => {
      doc.text(`${action}: ${count} (${((count / totalLive) * 100).toFixed(1)}%)`, 25, y);
      y += 7;
    });

    // Recent Activity
    if (y > 250) {
      doc.addPage();
      y = 20;
    } else {
      y += 10;
    }
    
    doc.setFontSize(16);
    doc.text('Aktuelle Aktivitäten (letzte 10)', 20, y);
    y += 10;
    
    doc.setFontSize(10);
    const recentLogs = liveLogs.slice(0, 10);
    recentLogs.forEach((log, idx) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      
      const date = format(new Date(log.created_date), 'dd.MM.yyyy HH:mm');
      const action = log.action_selected || 'N/A';
      const confidence = ((log.confidence || 0) * 100).toFixed(0);
      
      doc.text(`${idx + 1}. ${date} - ${action} (${confidence}% Konfidenz)`, 25, y);
      y += 6;
    });

    // Summary footer
    if (y > 260) {
      doc.addPage();
      y = 20;
    } else {
      y += 15;
    }
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text('Dieser Bericht wurde automatisch von Support-Hero generiert.', 20, y);

    const pdfBytes = doc.output('arraybuffer');
    const pdfBase64 = btoa(String.fromCharCode(...new Uint8Array(pdfBytes)));

    // Send email to all recipients
    for (const recipient of schedule.recipients) {
      await base44.integrations.Core.SendEmail({
        from_name: 'Support-Hero Analytics',
        to: recipient,
        subject: `Analytics Report - ${format(new Date(), 'dd.MM.yyyy')}`,
        body: `
          <h2>Ihr Support-Hero Analytics Report</h2>
          <p>Anbei finden Sie den automatisch generierten Analytics Report für die letzten ${schedule.time_range} Tage.</p>
          
          <h3>Zusammenfassung:</h3>
          <ul>
            <li>Gesamt E-Mails: ${kpis.total}</li>
            <li>Auto-Send Rate: ${kpis.autoSendRate.toFixed(1)}%</li>
            <li>SOP-Abdeckung: ${kpis.sopCoverage.toFixed(1)}%</li>
            <li>Ø Konfidenz: ${kpis.avgConfidence.toFixed(1)}%</li>
          </ul>
          
          <p>Den vollständigen Bericht finden Sie im Anhang.</p>
          <p><small>Dieser Report wurde automatisch generiert am ${format(new Date(), 'dd.MM.yyyy HH:mm')}</small></p>
        `
      });
    }

    // Update schedule
    await base44.entities.ReportSchedule.update(schedule_id, {
      last_sent_at: new Date().toISOString(),
    });

    return Response.json({ 
      success: true,
      sent_to: schedule.recipients.length,
      kpis 
    });
  } catch (error) {
    console.error('Report generation error:', error);
    return Response.json({ 
      error: error.message,
      details: error.stack 
    }, { status: 500 });
  }
});
// Utility-Funktionen zum Export einer Konversation als Text + Druck-Ansicht.
// Ohne Backend — baut rein aus dem Conversation-Objekt den Output.

function fmtDate(d) {
  if (!d) return '';
  const date = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('de-DE', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function senderLabel(msg) {
  if (msg.sender === 'ai' || msg.isAI) return msg.senderName || 'KI-Assistent';
  if (msg.sender === 'customer') return msg.senderName || 'Kunde';
  return msg.senderName || 'Agent';
}

// Baut einen sauberen Plain-Text-Export der gesamten Konversation.
export function conversationToText(conv) {
  if (!conv) return '';
  const lines = [];
  lines.push(`Ticket #${conv.ticketNr || conv.id}`);
  lines.push(`Betreff: ${conv.subject || '(kein Betreff)'}`);
  lines.push(`Kunde: ${conv.customerName || '—'}${conv.customerEmail ? ` <${conv.customerEmail}>` : ''}`);
  lines.push(`Kanal: ${conv.channel === 'livechat' ? 'Live-Chat' : 'E-Mail'}`);
  lines.push(`Status: ${conv.status || '—'}`);
  if (conv.assignee?.name) lines.push(`Zugewiesen an: ${conv.assignee.name}`);
  if (conv.tags?.length) lines.push(`Tags: ${conv.tags.join(', ')}`);
  lines.push('');
  lines.push('─'.repeat(60));

  const messages = conv.messages || [];
  messages.forEach((msg, i) => {
    lines.push('');
    lines.push(`[${senderLabel(msg)} · ${fmtDate(msg.time)}]`);
    lines.push((msg.text || '').trim());
    if (msg.attachments?.length) {
      const names = msg.attachments.map(a => typeof a === 'string' ? a : a.name).join(', ');
      lines.push(`📎 Anhänge: ${names}`);
    }
    if (i < messages.length - 1) lines.push('');
  });

  lines.push('');
  lines.push('─'.repeat(60));
  lines.push(`Exportiert: ${fmtDate(new Date())} · Support Hero`);
  return lines.join('\n');
}

// Kopiert die Konversation in die Zwischenablage. Liefert Promise<boolean>.
export async function copyConversationToClipboard(conv) {
  const text = conversationToText(conv);
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback für alte Browser / HTTP-Contexts.
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }
}

// HTML-Escape für Print-View (kein React — rohes HTML).
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// nl2br-sicher: Zeilenumbrüche zu <br>, HTML escaped.
function formatBody(text) {
  return esc(text || '').replace(/\r?\n/g, '<br>');
}

// Dedizierte Druck-Ansicht der Konversation.
// Öffnet ein neues Fenster, injiziert Print-CSS, triggert window.print().
// Wenn Popup blockiert → Fallback auf Print-Overlay (iframe) im aktuellen Fenster.
export function printConversation(conv) {
  if (!conv) return;
  const html = buildPrintHtml(conv);

  // Versuche neues Fenster zu öffnen.
  const w = window.open('', '_blank', 'width=820,height=900');
  if (w && w.document) {
    w.document.open();
    w.document.write(html);
    w.document.close();
    // onload nicht immer zuverlässig → kleiner Delay, damit Fonts/Styles greifen.
    setTimeout(() => {
      try {
        w.focus();
        w.print();
      } catch { /* ignore */ }
    }, 250);
    return;
  }

  // Popup blockiert → iframe-Fallback.
  const existing = document.getElementById('sh-print-iframe');
  if (existing) existing.remove();
  const iframe = document.createElement('iframe');
  iframe.id = 'sh-print-iframe';
  iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;';
  document.body.appendChild(iframe);
  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch { /* ignore */ }
    // Cleanup nach paar Sekunden (Browser hält Dialog kurz, dann weg).
    setTimeout(() => iframe.remove(), 2000);
  }, 250);
}

function buildPrintHtml(conv) {
  const title = `Ticket #${conv.ticketNr || conv.id} · ${conv.customerName || ''}`;
  const messagesHtml = (conv.messages || []).map(msg => {
    const who = senderLabel(msg);
    const isAgent = msg.sender !== 'customer' && msg.sender !== 'ai' && !msg.isAI;
    const side = isAgent ? 'agent' : (msg.sender === 'ai' || msg.isAI) ? 'ai' : 'customer';
    const atts = (msg.attachments || []).map(a => typeof a === 'string' ? a : a.name).join(', ');
    return `
      <div class="msg msg-${side}">
        <div class="meta">
          <span class="name">${esc(who)}</span>
          <span class="time">${esc(fmtDate(msg.time))}</span>
        </div>
        <div class="body">${formatBody(msg.text)}</div>
        ${atts ? `<div class="atts">📎 ${esc(atts)}</div>` : ''}
      </div>`;
  }).join('');

  const tagsHtml = (conv.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join(' ');

  return `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif;
    color: #1E293B;
    background: #FFFFFF;
    font-size: 13px;
    line-height: 1.6;
  }
  .page {
    max-width: 780px;
    margin: 0 auto;
    padding: 32px 40px;
  }
  header.head {
    border-bottom: 2px solid #1E293B;
    padding-bottom: 14px;
    margin-bottom: 22px;
  }
  .brand {
    font-size: 10px; font-weight: 600;
    color: #6366F1;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    margin-bottom: 4px;
  }
  h1 {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: #0F172A;
    letter-spacing: -0.01em;
  }
  h1 .nr {
    color: #94A3B8;
    font-weight: 400;
    margin-right: 8px;
  }
  .meta-grid {
    margin-top: 12px;
    display: grid;
    grid-template-columns: 120px 1fr;
    gap: 4px 16px;
    font-size: 11.5px;
  }
  .meta-grid dt { color: #94A3B8; font-weight: 500; }
  .meta-grid dd { margin: 0; color: #334155; }
  .tag {
    display: inline-block;
    font-size: 10.5px; font-weight: 500;
    color: #64748B; background: #F1F5F9;
    padding: 1px 7px; border-radius: 3px;
    margin-right: 4px;
  }
  section.thread {
    margin-top: 8px;
  }
  section.thread h2 {
    font-size: 10px; font-weight: 600;
    color: #94A3B8;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin: 0 0 12px;
  }
  .msg {
    padding: 10px 14px;
    border: 1px solid #E2E8F0;
    border-radius: 8px;
    margin-bottom: 10px;
    page-break-inside: avoid;
  }
  .msg-customer { background: #F8FAFC; border-color: #E2E8F0; }
  .msg-agent    { background: #FFFFFF; border-color: #E2E8F0; }
  .msg-ai       { background: #FFFFFF; border-color: #E2E8F0; border-left: 2px solid #6366F1; }
  .msg .meta {
    display: flex; justify-content: space-between;
    font-size: 11px;
    margin-bottom: 6px;
  }
  .msg .name { font-weight: 600; color: #334155; }
  .msg .time { color: #94A3B8; font-variant-numeric: tabular-nums; }
  .msg .body {
    font-size: 12.5px; line-height: 1.55; color: #1E293B;
    white-space: pre-wrap; word-wrap: break-word;
  }
  .msg .atts {
    margin-top: 6px; font-size: 10.5px; color: #64748B;
    padding-top: 6px; border-top: 1px dashed #E2E8F0;
  }
  footer.foot {
    margin-top: 24px;
    padding-top: 10px;
    border-top: 1px solid #E2E8F0;
    font-size: 10px;
    color: #94A3B8;
    display: flex; justify-content: space-between;
  }
  @media print {
    .page { padding: 12mm; max-width: none; }
    .no-print { display: none !important; }
    .msg { page-break-inside: avoid; }
    @page { margin: 15mm; }
  }
  @media screen {
    body { background: #F8FAFC; padding: 24px 0; }
    .page { background: #FFFFFF; box-shadow: 0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.08); border-radius: 8px; }
    .print-bar {
      position: sticky; top: 0; z-index: 10;
      background: #FFFFFF;
      border-bottom: 1px solid #E2E8F0;
      padding: 10px 16px;
      display: flex; justify-content: space-between; align-items: center;
      max-width: 780px; margin: -24px auto 24px;
      border-radius: 8px 8px 0 0;
    }
    .print-bar button {
      height: 32px; padding: 0 14px;
      background: #6366F1; color: #FFFFFF;
      border: none; border-radius: 7px;
      font-size: 13px; font-weight: 600;
      cursor: pointer; font-family: inherit;
    }
    .print-bar button:hover { background: #4F46E5; }
    .print-bar .hint { font-size: 11.5px; color: #64748B; }
  }
</style>
</head>
<body>
  <div class="print-bar no-print">
    <span class="hint">Druck-Ansicht · ${esc(title)}</span>
    <div>
      <button onclick="window.close()" style="background:#FFFFFF;color:#64748B;border:1px solid #E2E8F0;margin-right:6px">Schließen</button>
      <button onclick="window.print()">Drucken</button>
    </div>
  </div>
  <article class="page">
    <header class="head">
      <div class="brand">Support Hero</div>
      <h1><span class="nr">#${esc(conv.ticketNr || conv.id)}</span>${esc(conv.subject || '(kein Betreff)')}</h1>
      <dl class="meta-grid">
        <dt>Kunde</dt><dd>${esc(conv.customerName || '—')}${conv.customerEmail ? ` &lt;${esc(conv.customerEmail)}&gt;` : ''}</dd>
        <dt>Kanal</dt><dd>${conv.channel === 'livechat' ? 'Live-Chat' : 'E-Mail'}</dd>
        <dt>Status</dt><dd>${esc(conv.status || '—')}</dd>
        ${conv.assignee?.name ? `<dt>Zugewiesen</dt><dd>${esc(conv.assignee.name)}</dd>` : ''}
        ${tagsHtml ? `<dt>Tags</dt><dd>${tagsHtml}</dd>` : ''}
      </dl>
    </header>
    <section class="thread">
      <h2>Verlauf · ${(conv.messages || []).length} Nachrichten</h2>
      ${messagesHtml || '<div style="color:#94A3B8;font-size:12px">Keine Nachrichten vorhanden</div>'}
    </section>
    <footer class="foot">
      <span>Exportiert: ${esc(fmtDate(new Date()))}</span>
      <span>Support Hero · Kunden-Support</span>
    </footer>
  </article>
</body>
</html>`;
}

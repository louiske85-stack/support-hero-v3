import OpenAI from 'openai';

const openai = process.env.OPENAI_API_KEY ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY }) : null;

function fallbackHtml(text) {
  return text
    .split(/\n\s*\n/)
    .filter(p => p.trim())
    .map(p => `<p>${p.trim().replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>')}</p>`)
    .join('\n');
}

export async function structureToHtml(text) {
  if (!text || text.length < 40) return fallbackHtml(text);
  if (!openai) return fallbackHtml(text);
  const CHUNK = 10000;
  const chunks = [];
  for (let i = 0; i < text.length; i += CHUNK) chunks.push(text.slice(i, i + CHUNK));
  const parts = [];
  for (const chunk of chunks) {
    try {
      const resp = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [{
          role: 'user',
          content: `Wandle folgenden aus einer PDF extrahierten Text in sauberes, semantisches HTML um.

REGELN:
- <h1>/<h2>/<h3> für erkennbare Überschriften
- <p> für zusammenhängende Absätze
- <ul>/<ol>/<li> für Listen
- <table>/<thead>/<tbody>/<tr>/<th>/<td> für tabellarische Daten
- <strong> für fett, <em> für kursiv
- NUR reines HTML, keine <html>/<head>/<body>, kein CSS, keine Klassen
- Inhalt unverändert lassen — nichts zusammenfassen oder weglassen

Antwort als JSON: {"html":"<das-html>"}.

Text:
${chunk}`,
        }],
        response_format: { type: 'json_object' },
        temperature: 0,
      });
      const parsed = JSON.parse(resp.choices[0].message.content);
      if (parsed?.html) parts.push(parsed.html);
    } catch (e) {
      console.error('structureToHtml chunk failed:', e.message);
    }
  }
  const html = parts.join('\n');
  return html.trim().length > 50 ? html : fallbackHtml(text);
}

import { google } from 'googleapis';

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/userinfo.email',
];

export function oauthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URL || 'http://localhost:3001/api/gmail/callback'
  );
}

export function authUrl(state) {
  const oauth2 = oauthClient();
  return oauth2.generateAuthUrl({ access_type: 'offline', prompt: 'consent', scope: SCOPES, state });
}

export async function tokenFromCode(code) {
  const oauth2 = oauthClient();
  const { tokens } = await oauth2.getToken(code);
  return tokens;
}

export function gmailClientFromTokens(tokens) {
  const oauth2 = oauthClient();
  oauth2.setCredentials(tokens);
  return google.gmail({ version: 'v1', auth: oauth2 });
}

export async function listRecentMessages(tokens, maxResults = 25) {
  const gmail = gmailClientFromTokens(tokens);
  const list = await gmail.users.messages.list({ userId: 'me', maxResults, q: 'in:inbox' });
  const ids = list.data.messages || [];
  const msgs = [];
  for (const { id } of ids) {
    const { data } = await gmail.users.messages.get({ userId: 'me', id, format: 'metadata', metadataHeaders: ['From', 'Subject', 'Date'] });
    const headers = Object.fromEntries((data.payload?.headers || []).map(h => [h.name, h.value]));
    msgs.push({ id, threadId: data.threadId, snippet: data.snippet, from: headers.From, subject: headers.Subject, date: headers.Date });
  }
  return msgs;
}

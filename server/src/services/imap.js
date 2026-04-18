import { ImapFlow } from 'imapflow';
import { simpleParser } from 'mailparser';

export async function fetchRecentImap({ host, port = 993, secure = true, user, pass, limit = 25 }) {
  const client = new ImapFlow({ host, port, secure, auth: { user, pass }, logger: false });
  await client.connect();
  const out = [];
  const lock = await client.getMailboxLock('INBOX');
  try {
    const mbox = client.mailbox;
    const total = mbox.exists;
    if (!total) return out;
    const start = Math.max(1, total - limit + 1);
    for await (const msg of client.fetch(`${start}:*`, { source: true, envelope: true, uid: true })) {
      const parsed = await simpleParser(msg.source);
      out.push({
        uid: msg.uid,
        from: parsed.from?.text,
        to: parsed.to?.text,
        subject: parsed.subject,
        date: parsed.date,
        text: parsed.text?.slice(0, 5000),
        html: parsed.html?.slice(0, 20000),
      });
    }
  } finally {
    lock.release();
    await client.logout();
  }
  return out.reverse();
}

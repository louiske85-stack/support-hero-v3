import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { db } from '../lib/db.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const COOKIE = 'sh_auth';

function setCookie(res, token) {
  res.setHeader('Set-Cookie', `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`);
}

function readToken(req) {
  const header = req.headers.cookie || '';
  const match = header.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  if (!match) return null;
  return match.slice(COOKIE.length + 1);
}

router.post('/register', async (req, res) => {
  const { email, password, full_name } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'email & password required' });
  const existing = db.prepare('SELECT 1 FROM "user" WHERE email = ?').get(email);
  if (existing) return res.status(409).json({ error: 'Email already registered' });
  const id = nanoid();
  const hash = await bcrypt.hash(password, 10);
  db.prepare('INSERT INTO "user" (id, email, password_hash, full_name) VALUES (?, ?, ?, ?)')
    .run(id, email, hash, full_name || null);
  const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '30d' });
  setCookie(res, token);
  res.json({ id, email, full_name });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};
  const user = db.prepare('SELECT * FROM "user" WHERE email = ?').get(email);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
  setCookie(res, token);
  res.json({ id: user.id, email: user.email, full_name: user.full_name });
});

router.post('/logout', (req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Max-Age=0`);
  res.json({ ok: true });
});

router.get('/me', (req, res) => {
  const token = readToken(req);
  if (!token) {
    // Dev fallback — auto-login as local user
    return res.json({ id: 'local', email: 'dev@local', full_name: 'Dev User' });
  }
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = db.prepare('SELECT id, email, full_name, role FROM "user" WHERE id = ?').get(payload.id);
    if (!user) return res.status(401).json({ error: 'User not found' });
    res.json(user);
  } catch {
    res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;

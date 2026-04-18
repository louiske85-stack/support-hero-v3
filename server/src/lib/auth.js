import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const COOKIE = 'sh_auth';
const ALLOW_DEV_USER = process.env.ALLOW_DEV_USER !== 'false'; // default true in dev

function readToken(req) {
  const header = req.headers.cookie || '';
  const match = header.split(';').map(s => s.trim()).find(s => s.startsWith(COOKIE + '='));
  if (!match) return null;
  return match.slice(COOKIE.length + 1);
}

export function requireAuth(req, res, next) {
  const token = readToken(req);
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = payload;
      return next();
    } catch {
      return res.status(401).json({ error: 'Invalid token' });
    }
  }
  if (ALLOW_DEV_USER) {
    req.user = { id: 'local', email: 'dev@local' };
    return next();
  }
  return res.status(401).json({ error: 'Authentication required' });
}

// Redact fields that look like credentials/secrets in a data object
const SECRET_KEYS = /pass|password|token|secret|api[_-]?key|access[_-]?token|refresh[_-]?token|client[_-]?secret|credentials?/i;
export function redactSecrets(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const clone = Array.isArray(obj) ? [...obj] : { ...obj };
  for (const k of Object.keys(clone)) {
    if (SECRET_KEYS.test(k)) {
      clone[k] = '[redacted]';
    } else if (clone[k] && typeof clone[k] === 'object') {
      clone[k] = redactSecrets(clone[k]);
    }
  }
  return clone;
}

// Entities whose data we must scrub on read
export const SENSITIVE_ENTITIES = new Set([
  'integration', 'email-account', 'shopify-product', 'integration-account',
]);

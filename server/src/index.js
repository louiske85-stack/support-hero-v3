import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import healthRoute from './routes/health.js';
import functionsRoute from './routes/functions.js';
import filesRoute from './routes/files.js';
import shopifyRoute from './routes/shopify.js';
import authRoute from './routes/auth.js';
import emailRoute from './routes/email.js';
import { createEntityRouter } from './routes/entity.js';
import { ENTITIES, ensureTable } from './lib/db.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: (origin, cb) => cb(null, true), credentials: true }));
app.use(express.json({ limit: '20mb' }));

app.use('/api/health', healthRoute);
// Dynamic entity routes — auto-creates table + router for any /api/<kebab-name>
const entityCache = new Set();
app.use((req, res, next) => {
  const m = req.path.match(/^\/api\/([a-z][a-z0-9-]*)(?:\/|$)/);
  if (!m) return next();
  const ep = m[1];
  const skip = ['health', 'functions', 'files', 'shopify', 'auth', 'email'];
  if (skip.includes(ep)) return next();
  if (!entityCache.has(ep)) {
    ensureTable(ep);
    app.use(`/api/${ep}`, createEntityRouter(ep));
    entityCache.add(ep);
  }
  next();
});
for (const ep of ENTITIES) {
  ensureTable(ep);
  app.use(`/api/${ep}`, createEntityRouter(ep));
  entityCache.add(ep);
}
app.use('/api/functions', functionsRoute);
app.use('/api/files', filesRoute);
app.use('/api/shopify', shopifyRoute);
app.use('/api/auth', authRoute);
app.use('/api/email', emailRoute);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

app.listen(PORT, () => console.log(`[server] http://localhost:${PORT}`));

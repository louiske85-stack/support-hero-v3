import { Router } from 'express';
import crypto from 'node:crypto';
import { nanoid } from 'nanoid';
import { db } from '../lib/db.js';
import { ShopifyClient, clientFromIntegration } from '../services/shopify.js';

const router = Router();

const CLIENT_ID = process.env.SHOPIFY_API_KEY;
const CLIENT_SECRET = process.env.SHOPIFY_API_SECRET;
const SCOPES = 'read_orders,read_customers,read_products';
const REDIRECT = process.env.SHOPIFY_REDIRECT_URL || 'http://localhost:3001/api/shopify/callback';

router.get('/install', (req, res) => {
  const { shop } = req.query;
  if (!shop) return res.status(400).json({ error: 'shop param required (e.g. my-store.myshopify.com)' });
  const state = crypto.randomBytes(16).toString('hex');
  db.prepare(`INSERT INTO "integration" (id, data, created_by) VALUES (?, ?, ?)`)
    .run(state, JSON.stringify({ provider: 'shopify', shop, status: 'pending_oauth' }), 'local');
  const url = `https://${shop}/admin/oauth/authorize?client_id=${CLIENT_ID}&scope=${encodeURIComponent(SCOPES)}&redirect_uri=${encodeURIComponent(REDIRECT)}&state=${state}`;
  res.redirect(url);
});

router.get('/callback', async (req, res, next) => {
  try {
    const { shop, code, state } = req.query;
    const pending = db.prepare('SELECT * FROM "integration" WHERE id = ?').get(state);
    if (!pending) return res.status(400).send('Invalid state');
    const tokenRes = await fetch(`https://${shop}/admin/oauth/access_token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ client_id: CLIENT_ID, client_secret: CLIENT_SECRET, code }),
    });
    const { access_token } = await tokenRes.json();
    const data = { provider: 'shopify', shop, access_token, status: 'connected' };
    db.prepare(`UPDATE "integration" SET data = ?, updated_at = datetime('now') WHERE id = ?`)
      .run(JSON.stringify(data), state);
    res.send(`<h2>Shopify verbunden</h2><p>Shop: ${shop}</p><p>Du kannst diesen Tab schließen.</p>`);
  } catch (e) { next(e); }
});

router.post('/connect-manual', (req, res) => {
  const { shop, access_token } = req.body;
  if (!shop || !access_token) return res.status(400).json({ error: 'shop and access_token required' });
  const id = nanoid();
  db.prepare(`INSERT INTO "integration" (id, data, created_by) VALUES (?, ?, ?)`)
    .run(id, JSON.stringify({ provider: 'shopify', shop, access_token, status: 'connected' }), 'local');
  res.json({ id, shop, status: 'connected' });
});

async function withClient(req, res, handler) {
  try {
    const { integrationId } = req.query;
    const client = integrationId
      ? await clientFromIntegration(integrationId, db)
      : new ShopifyClient({ shop: req.query.shop, accessToken: req.query.token });
    const result = await handler(client);
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

router.get('/orders', (req, res) => withClient(req, res, c => c.orders({ limit: Number(req.query.limit) || 50, status: req.query.status })));
router.get('/orders/:id', (req, res) => withClient(req, res, c => c.order(req.params.id)));
router.get('/customers', (req, res) => withClient(req, res, c => c.customers({ limit: Number(req.query.limit) || 50 })));
router.get('/customers/by-email', (req, res) => withClient(req, res, c => c.customerByEmail(req.query.email)));
router.get('/products', (req, res) => withClient(req, res, c => c.products({ limit: Number(req.query.limit) || 50 })));
router.get('/shop-info', (req, res) => withClient(req, res, c => c.shop_()));

export default router;

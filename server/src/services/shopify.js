const API_VERSION = '2024-10';

export class ShopifyClient {
  constructor({ shop, accessToken }) {
    if (!shop || !accessToken) throw new Error('shop and accessToken required');
    this.shop = shop.replace(/^https?:\/\//, '').replace(/\/$/, '');
    this.token = accessToken;
    this.base = `https://${this.shop}/admin/api/${API_VERSION}`;
  }

  async request(path, { method = 'GET', body } = {}) {
    const res = await fetch(`${this.base}${path}`, {
      method,
      headers: {
        'X-Shopify-Access-Token': this.token,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`Shopify ${res.status}: ${await res.text()}`);
    return res.json();
  }

  orders({ limit = 50, status = 'any' } = {}) {
    return this.request(`/orders.json?limit=${limit}&status=${status}`);
  }
  order(id) { return this.request(`/orders/${id}.json`); }
  customers({ limit = 50 } = {}) { return this.request(`/customers.json?limit=${limit}`); }
  customer(id) { return this.request(`/customers/${id}.json`); }
  customerByEmail(email) { return this.request(`/customers/search.json?query=email:${encodeURIComponent(email)}`); }
  products({ limit = 50 } = {}) { return this.request(`/products.json?limit=${limit}`); }
  shop_() { return this.request(`/shop.json`); }
}

export async function clientFromIntegration(integrationId, db) {
  const row = db.prepare('SELECT * FROM integration WHERE id = ?').get(integrationId);
  if (!row) throw new Error('Integration not found');
  const data = JSON.parse(row.data || '{}');
  if (data.provider !== 'shopify') throw new Error('Not a Shopify integration');
  return new ShopifyClient({ shop: data.shop, accessToken: data.access_token });
}

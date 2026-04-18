const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

async function request(method, path, body) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    credentials: 'include',
  });
  if (!res.ok) {
    const text = await res.text();
    const err = new Error(`${res.status} ${text}`);
    err.status = res.status;
    throw err;
  }
  return res.status === 204 ? null : res.json();
}

function qs(params) {
  if (!params || !Object.keys(params).length) return '';
  const cleaned = {};
  for (const k of Object.keys(params)) if (params[k] != null) cleaned[k] = params[k];
  if (!Object.keys(cleaned).length) return '';
  return '?' + new URLSearchParams(cleaned).toString();
}

function createEntity(endpoint) {
  return {
    list: async (sort, limit) => request('GET', `/${endpoint}${qs({ limit })}`),
    filter: async (filters = {}, sort, limit) => request('GET', `/${endpoint}${qs({ ...filters, limit })}`),
    get: (id) => request('GET', `/${endpoint}/${id}`),
    create: (data) => request('POST', `/${endpoint}`, data),
    update: (id, data) => request('PATCH', `/${endpoint}/${id}`, data),
    delete: (id) => request('DELETE', `/${endpoint}/${id}`),
    subscribe: () => () => {},
  };
}

const toEndpoint = (name) => name.replace(/([A-Z])/g, '-$1').toLowerCase().replace(/^-/, '');

// Proxy: any entity access auto-creates a CRUD client pointing at /api/<kebab-name>
const entities = new Proxy({}, {
  get(target, prop) {
    if (typeof prop !== 'string') return undefined;
    if (!target[prop]) target[prop] = createEntity(toEndpoint(prop));
    return target[prop];
  },
});

export const api = {
  auth: {
    me: async () => {
      try { return await request('GET', '/auth/me'); }
      catch { return { id: 'local', email: 'dev@local', full_name: 'Dev User' }; }
    },
    logout: () => { /* no-op in dev */ },
    redirectToLogin: () => { /* no-op in dev */ },
  },
  entities,
  functions: {
    invoke: async (name, payload) => {
      const data = await request('POST', `/functions/${name}`, payload);
      return { data, status: 200 };
    },
  },
  integrations: {
    Core: {
      InvokeLLM: (payload) => request('POST', '/functions/invokeLLM', payload),
      UploadFile: async ({ file }) => {
        const fd = new FormData();
        fd.append('file', file);
        const res = await fetch(`${API_BASE}/files/upload`, { method: 'POST', body: fd, credentials: 'include' });
        if (!res.ok) throw new Error('Upload failed');
        return res.json();
      },
      ExtractDataFromUploadedFile: async ({ file_url }) => {
        return request('POST', '/files/extract', { file_url });
      },
      ExtractQAFromUploadedFile: async ({ file_url }) => {
        return request('POST', '/files/extract-qa', { file_url });
      },
      ExtractQAFromText: async ({ text, source }) => {
        return request('POST', '/files/text-to-qa', { text, source });
      },
      ProcessFileAsync: async ({ file_url, sourceId, mode }) => {
        return request('POST', '/files/process-async', { file_url, sourceId, mode });
      },
    },
  },
  appLogs: {
    logUserInApp: async () => null,
  },
};

export default api;

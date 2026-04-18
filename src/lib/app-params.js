export const appParams = {
  appId: 'local',
  token: null,
  fromUrl: typeof window !== 'undefined' ? window.location.href : '',
  functionsVersion: 'local',
  appBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
};

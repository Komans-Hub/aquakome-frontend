import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

const client = axios.create({ baseURL: API_URL });

function getTokens() {
  return {
    accessToken: localStorage.getItem('aquakome_access_token'),
    refreshToken: localStorage.getItem('aquakome_refresh_token'),
  };
}

function setAccessToken(token) {
  localStorage.setItem('aquakome_access_token', token);
}

export function setTokens({ accessToken, refreshToken }) {
  localStorage.setItem('aquakome_access_token', accessToken);
  if (refreshToken) localStorage.setItem('aquakome_refresh_token', refreshToken);
}

export function clearTokens() {
  localStorage.removeItem('aquakome_access_token');
  localStorage.removeItem('aquakome_refresh_token');
}

client.interceptors.request.use((config) => {
  const { accessToken } = getTokens();
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// On a 401, try exactly one silent refresh before giving up — avoids infinite loops.
let refreshPromise = null;

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const { refreshToken } = getTokens();
      if (!refreshToken) {
        clearTokens();
        return Promise.reject(error);
      }
      try {
        if (!refreshPromise) {
          refreshPromise = axios
            .post(`${API_URL}/auth/refresh`, { refreshToken })
            .finally(() => {
              refreshPromise = null;
            });
        }
        const { data } = await refreshPromise;
        setAccessToken(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return client(original);
      } catch (refreshErr) {
        clearTokens();
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      }
    }
    return Promise.reject(error);
  }
);

export default client;

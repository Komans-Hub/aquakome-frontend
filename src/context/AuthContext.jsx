import { createContext, useContext, useEffect, useState } from 'react';
import client, { setTokens, clearTokens } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [farm, setFarm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('aquakome_access_token');
    if (!token) {
      setLoading(false);
      return;
    }
    client
      .get('/farm/me')
      .then(({ data }) => setFarm(data))
      .catch(() => clearTokens())
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const { data } = await client.post('/auth/login', { email, password });
    setTokens(data);
    setFarm(data.farm);
    return data.farm;
  }

  async function signup(payload) {
    const { data } = await client.post('/auth/signup', payload);
    setTokens(data);
    setFarm(data.farm);
    return data.farm;
  }

  function logout() {
    const refreshToken = localStorage.getItem('aquakome_refresh_token');
    client.post('/auth/logout', { refreshToken }).catch(() => {});
    clearTokens();
    setFarm(null);
  }

  return (
    <AuthContext.Provider value={{ farm, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

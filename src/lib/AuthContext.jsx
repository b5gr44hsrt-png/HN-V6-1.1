import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth } from '@/api/localStore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser]           = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = () =>
    auth.me()
      .then(u => { setUser(u); setIsLoading(false); })
      .catch(() => { setUser(null); setIsLoading(false); });

  useEffect(() => { refresh(); }, []);

  const login    = async (creds) => { const u = await auth.login(creds);    setUser(u); return u; };
  const register = async (data)  => { const u = await auth.register(data);  setUser(u); return u; };
  const logout   = async ()      => { setUser(null); await auth.logout(); };
  const updateUser = async (data) => { const u = await auth.updateMe(data); setUser(u); return u; };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, logout, updateUser, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

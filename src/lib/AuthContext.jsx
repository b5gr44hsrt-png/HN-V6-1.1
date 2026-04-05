import React, { createContext, useState, useContext, useEffect } from 'react';
import { auth } from '@/api/localStore';

const AuthContext = createContext();

// Auto-creates a guest user if no session exists — no login required
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    auth.me()
      .then(u => { setUser(u); setIsLoading(false); })
      .catch(async () => {
        // No active session — auto-create a guest user
        const guestEmail = `gast_${Math.random().toString(36).slice(2, 9)}@demo.hn`;
        try {
          const u = await auth.register({
            email: guestEmail,
            password: 'Gast1234!',
            full_name: 'Gast Nutzer',
          });
          setUser(u);
        } catch {
          // If register fails for any reason, app still works with user=null
        }
        setIsLoading(false);
      });
  }, []);

  const login      = async (creds) => { const u = await auth.login(creds);    setUser(u); return u; };
  const register   = async (data)  => { const u = await auth.register(data);  setUser(u); return u; };
  const logout     = ()            => { auth.logout(); };
  const updateUser = async (data)  => { const u = await auth.updateMe(data);  setUser(u); return u; };
  const refresh    = ()            => auth.me().then(u => setUser(u)).catch(() => {});

  const isGuest = !!user && user.email.endsWith('@demo.hn');

  return (
    <AuthContext.Provider value={{ user, isLoading, isGuest, login, register, logout, updateUser, refresh }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

import React, { createContext, useState, useContext, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext();

async function fetchUser(supabaseUser) {
  if (!supabaseUser) return null;
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', supabaseUser.id)
    .single();
  return {
    id: supabaseUser.id,
    email: supabaseUser.email,
    full_name: profile?.full_name ?? supabaseUser.user_metadata?.full_name ?? '',
    bio: profile?.bio ?? '',
    skills: profile?.skills ?? [],
    profile_image: profile?.profile_image ?? '',
    location_district: profile?.location_district ?? '',
    location_lat: profile?.location_lat ?? null,
    location_lng: profile?.location_lng ?? null,
    phone: profile?.phone ?? '',
    is_verified: profile?.is_verified ?? false,
    is_pro: profile?.is_pro ?? false,
    is_premium: profile?.is_premium ?? false,
    boost_credits: profile?.boost_credits ?? 0,
    show_bio: profile?.show_bio ?? true,
    show_skills: profile?.show_skills ?? true,
    show_phone: profile?.show_phone ?? false,
  };
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      const u = await fetchUser(session?.user ?? null);
      setUser(u);
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = await fetchUser(session?.user ?? null);
      setUser(u);
    });

    return () => subscription.unsubscribe();
  }, []);

  const login = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw { message: error.message };
    const u = await fetchUser(data.user);
    setUser(u);
    return u;
  };

  const register = async ({ email, password, full_name }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name } },
    });
    if (error) throw { message: error.message };
    const needsVerification = !data.session;
    if (data.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name,
        bio: '',
        skills: [],
        profile_image: '',
        location_district: '',
        phone: '',
        is_verified: false,
        is_pro: false,
        is_premium: false,
        boost_credits: 0,
      });
      if (!needsVerification) {
        const u = await fetchUser(data.user);
        setUser(u);
        return { user: u, needsVerification: false };
      }
    }
    return { user: null, needsVerification: true };
  };

  const requestPasswordReset = async (email) => {
    const res = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw { message: data.error || 'Fehler beim Senden der E-Mail.' };
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    window.location.href = '/';
  };

  const updateUser = async (data) => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) throw new Error('Nicht eingeloggt');
    const { error } = await supabase.from('profiles').update(data).eq('id', authUser.id);
    if (error) throw error;
    const updated = { ...user, ...data };
    setUser(updated);
    return updated;
  };

  const refresh = async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    const u = await fetchUser(authUser);
    setUser(u);
  };

  // isGuest = not logged in (replaces the old @demo.hn guest concept)
  const isGuest = !isLoading && !user;

  return (
    <AuthContext.Provider value={{ user, isLoading, isGuest, login, register, logout, updateUser, refresh, requestPasswordReset }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

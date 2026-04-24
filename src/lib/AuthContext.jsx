import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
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
    full_name: profile?.full_name ?? supabaseUser.user_metadata?.full_name ?? supabaseUser.user_metadata?.name ?? '',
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

async function ensureProfile(supabaseUser) {
  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .eq('id', supabaseUser.id)
    .single();
  if (existing) return;
  const meta = supabaseUser.user_metadata ?? {};
  await supabase.from('profiles').upsert({
    id: supabaseUser.id,
    full_name: meta.full_name || meta.name || meta.user_name || '',
    bio: '',
    skills: [],
    profile_image: meta.avatar_url || meta.picture || '',
    location_district: '',
    phone: '',
    is_verified: false,
    is_pro: false,
    is_premium: false,
    boost_credits: 0,
  });
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let initialized = false;

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        await ensureProfile(session.user);
      }
      const u = await fetchUser(session?.user ?? null);
      setUser(u);
      if (!initialized) {
        initialized = true;
        setIsLoading(false);
      }
    });

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!initialized) {
        const u = await fetchUser(session?.user ?? null);
        setUser(u);
        setIsLoading(false);
        initialized = true;
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const signInWithProvider = async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw { message: error.message };
  };

  const signInWithMagicLink = async (email) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) throw { message: error.message };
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
    setUser(prev => ({ ...prev, ...data }));
    return data;
  };

  const refresh = useCallback(async () => {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    const u = await fetchUser(authUser);
    setUser(u);
  }, []);

  const isGuest = !isLoading && !user;

  return (
    <AuthContext.Provider value={{ user, isLoading, isGuest, signInWithProvider, signInWithMagicLink, logout, updateUser, refresh, requestPasswordReset }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

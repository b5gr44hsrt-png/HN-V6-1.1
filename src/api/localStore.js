// ── HilfeNebenan Data Store ────────────────────────────────────────────────────
// Backed by Supabase (tables + storage)

import { supabase } from '@/lib/supabase';

// ── Generic entity factory (maps to a Supabase table) ─────────────────────────
function makeEntity(tableName) {
  return {
    async filter(conditions = {}, sortField, limit) {
      let query = supabase.from(tableName).select('*');
      for (const [key, val] of Object.entries(conditions)) {
        query = query.eq(key, val);
      }
      if (sortField) {
        const desc = sortField.startsWith('-');
        const field = desc ? sortField.slice(1) : sortField;
        query = query.order(field, { ascending: !desc });
      }
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw error;
      return data ?? [];
    },
    async get(id) {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .single();
      if (error?.code === 'PGRST116') return null;
      if (error) throw error;
      return data;
    },
    async create(data) {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Nicht eingeloggt');
      const { data: created, error } = await supabase
        .from(tableName)
        .insert({ ...data, created_by: user.email })
        .select()
        .single();
      if (error) throw error;
      return created;
    },
    async update(id, data) {
      const { data: updated, error } = await supabase
        .from(tableName)
        .update({ ...data, updated_date: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return updated;
    },
    async delete(id) {
      const { error } = await supabase.from(tableName).delete().eq('id', id);
      if (error) throw error;
      return { success: true };
    },
  };
}

export const entities = {
  Task: makeEntity('tasks'),
  Review: makeEntity('reviews'),
  ChatMessage: makeEntity('messages'),
  TaskApplication: makeEntity('task_applications'),
};

// ── File upload via Supabase Storage ──────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export const integrations = {
  Core: {
    async UploadFile({ file }) {
      if (file.size > MAX_FILE_SIZE) {
        throw new Error('Datei zu groß. Max. 5 MB erlaubt.');
      }
      if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
        throw new Error('Nur JPEG, PNG, WebP und GIF Dateien sind erlaubt.');
      }
      const ext = file.name?.split('.').pop()?.toLowerCase();
      const fileName = `${crypto.randomUUID()}.${ext}`;
      const { data, error } = await supabase.storage
        .from('uploads')
        .upload(fileName, file, { contentType: file.type });
      if (error) throw new Error(error.message);
      const { data: { publicUrl } } = supabase.storage
        .from('uploads')
        .getPublicUrl(data.path);
      return { file_url: publicUrl };
    },
  },
};

// ── Location helpers ───────────────────────────────────────────────────────────
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*Math.sin(dLng/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

export function requestLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject('Geolocation nicht unterstützt');
    navigator.geolocation.getCurrentPosition(
      pos => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      err => reject(err.message)
    );
  });
}

// ── Monetization ──────────────────────────────────────────────────────────────
export const pricing = {
  BOOST_PRICE_EUR: 1.99,
  PRO_PRICE_EUR: 4.99,
  PREMIUM_PRICE_EUR: 9.99,
  COMMISSION_PCT: 5,
};

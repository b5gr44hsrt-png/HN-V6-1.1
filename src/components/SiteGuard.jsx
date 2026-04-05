// ============================================================
// SITE GUARD – Temporärer Passwortschutz
// Zum Entfernen: Diese Datei löschen + in main.jsx den
// SiteGuard-Import und <SiteGuard>…</SiteGuard> entfernen.
// ============================================================
import { useState, useEffect } from 'react';

// SHA-256 Hash von: +1p-gW7M-kg,
const PASSWORD_HASH = '247fb0d9bf6b32e435f8d7e9b3b4c0fb629a7b439d6f1471024e06b351020343';
const SESSION_KEY = '__hn_access__';

async function sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function SiteGuard({ children }) {
  const [unlocked, setUnlocked] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored === PASSWORD_HASH) {
      setUnlocked(true);
    }
    setChecking(false);
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const hash = await sha256(input);
    if (hash === PASSWORD_HASH) {
      sessionStorage.setItem(SESSION_KEY, hash);
      setUnlocked(true);
    } else {
      setError('Falsches Passwort. Bitte erneut versuchen.');
      setInput('');
    }
    setLoading(false);
  }

  if (checking) return null;
  if (unlocked) return children;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#f8f9fa',
      fontFamily: 'system-ui, -apple-system, sans-serif',
    }}>
      <div style={{
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
        padding: '48px 40px',
        width: '100%',
        maxWidth: '380px',
        textAlign: 'center',
      }}>
        <div style={{ marginBottom: '8px' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
            stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <h1 style={{ fontSize: '22px', fontWeight: 700, color: '#111', margin: '0 0 6px' }}>
          HilfeNebenan
        </h1>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 28px' }}>
          Bitte gib das Passwort ein, um fortzufahren.
        </p>
        <form onSubmit={handleSubmit}>
          <input
            type="password"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Passwort"
            autoFocus
            required
            style={{
              width: '100%',
              padding: '10px 14px',
              fontSize: '15px',
              border: error ? '1.5px solid #ef4444' : '1.5px solid #d1d5db',
              borderRadius: '8px',
              outline: 'none',
              boxSizing: 'border-box',
              marginBottom: '12px',
              transition: 'border-color 0.15s',
            }}
            onFocus={(e) => { e.target.style.borderColor = '#2563eb'; }}
            onBlur={(e) => { e.target.style.borderColor = error ? '#ef4444' : '#d1d5db'; }}
          />
          {error && (
            <p style={{ color: '#ef4444', fontSize: '13px', margin: '-4px 0 12px', textAlign: 'left' }}>
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={loading || !input}
            style={{
              width: '100%',
              padding: '11px',
              background: loading || !input ? '#93c5fd' : '#2563eb',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '15px',
              fontWeight: 600,
              cursor: loading || !input ? 'not-allowed' : 'pointer',
              transition: 'background 0.15s',
            }}
          >
            {loading ? 'Wird geprüft…' : 'Einloggen'}
          </button>
        </form>
      </div>
    </div>
  );
}

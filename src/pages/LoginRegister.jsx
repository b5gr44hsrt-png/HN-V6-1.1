import { useState } from 'react';

const APP_VERSION = 'HN-V5-23.04-1.6';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button, Input, Label, Card, CardContent } from '@/components/ui/index';
import { Loader2, Mail, Lock, User, Eye, EyeOff, CheckCircle, XCircle, Info, LogIn, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { requestLocation } from '@/api/localStore';

function PasswordStrength({ password }) {
  const checks = [
    { label: 'Mindestens 8 Zeichen', ok: password.length >= 8 },
    { label: 'Großbuchstabe (A–Z)', ok: /[A-Z]/.test(password) },
    { label: 'Zahl (0–9)', ok: /[0-9]/.test(password) },
    { label: 'Sonderzeichen (!@#…)', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < score ? colors[score - 1] : 'bg-muted'}`} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
        {checks.map(c => (
          <span key={c.label} className={`flex items-center gap-1 text-[11px] ${c.ok ? 'text-green-600' : 'text-muted-foreground'}`}>
            {c.ok ? <CheckCircle className="w-3 h-3 shrink-0" /> : <XCircle className="w-3 h-3 shrink-0" />}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ── E-Mail bestätigen Hinweis ─────────────────────────────────────────────────
function VerifyEmailHint({ email, onBack }) {
  return (
    <div className="text-center">
      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
        <Mail className="w-8 h-8 text-primary" />
      </div>
      <h2 className="text-xl font-bold mb-2">Bitte bestätige deine E-Mail</h2>
      <p className="text-muted-foreground text-sm mb-1">
        Wir haben eine Bestätigungs-E-Mail an
      </p>
      <p className="font-semibold text-foreground mb-4">{email}</p>
      <p className="text-muted-foreground text-sm mb-6">
        Klicke auf den Link in der E-Mail, um dein Konto zu aktivieren.
        Schau auch im Spam-Ordner nach.
      </p>
      <Button variant="outline" className="rounded-xl w-full" onClick={onBack}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück zur Anmeldung
      </Button>
    </div>
  );
}

// ── Passwort vergessen ────────────────────────────────────────────────────────
function ForgotPasswordForm({ onBack }) {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) { toast.error('Bitte gib deine E-Mail ein.'); return; }
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSent(true);
    } catch (err) {
      toast.error(err.message || 'Fehler beim Senden.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className="text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-xl font-bold mb-2">E-Mail gesendet</h2>
        <p className="text-muted-foreground text-sm mb-1">
          Wir haben einen Reset-Link an
        </p>
        <p className="font-semibold text-foreground mb-4">{email}</p>
        <p className="text-muted-foreground text-sm mb-6">
          Klicke auf den Link in der E-Mail, um ein neues Passwort zu setzen.
          Schau auch im Spam-Ordner nach.
        </p>
        <Button variant="outline" className="rounded-xl w-full" onClick={onBack}>
          <ArrowLeft className="w-4 h-4 mr-2" /> Zurück zur Anmeldung
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="w-4 h-4" /> Zurück
        </button>
        <h2 className="text-lg font-bold">Passwort zurücksetzen</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Gib deine E-Mail ein. Wir schicken dir einen Reset-Link.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="reset-email">E-Mail</Label>
          <div className="relative mt-1.5">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              id="reset-email"
              type="email"
              placeholder="max@beispiel.de"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="pl-10 h-12 rounded-xl"
              autoComplete="email"
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold" disabled={loading}>
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Reset-Link senden'}
        </Button>
      </form>
    </>
  );
}

// ── Haupt-Komponente ──────────────────────────────────────────────────────────
export default function LoginRegister() {
  const [mode, setMode] = useState('login'); // 'login' | 'register' | 'forgot' | 'verify'
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [form, setForm] = useState({
    email: '', password: '', password2: '', full_name: '',
    agb: false, datenschutz: false,
  });

  const { login, register, isGuest } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const passwordOk =
    form.password.length >= 8 &&
    /[A-Z]/.test(form.password) &&
    /[0-9]/.test(form.password) &&
    /[^A-Za-z0-9]/.test(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) { toast.error('Bitte fülle alle Felder aus.'); return; }
    if (mode === 'register') {
      if (!form.full_name) { toast.error('Bitte gib deinen Namen ein.'); return; }
      if (!passwordOk) { toast.error('Passwort erfüllt nicht die Mindestanforderungen.'); return; }
      if (form.password !== form.password2) { toast.error('Passwörter stimmen nicht überein.'); return; }
      if (!form.agb || !form.datenschutz) { toast.error('Bitte stimme den AGB und der Datenschutzerklärung zu.'); return; }
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
        navigate(from, { replace: true });
      } else {
        const result = await register({ email: form.email, password: form.password, full_name: form.full_name });
        if (result.needsVerification) {
          setRegisteredEmail(form.email);
          setMode('verify');
        } else {
          try {
            const { requestLocation: getLocation } = await import('@/api/localStore');
            const loc = await getLocation();
            const { updateUser } = result;
            if (updateUser) await updateUser({ location_lat: loc.lat, location_lng: loc.lng });
            toast.success('Konto erstellt und Standort gespeichert!');
          } catch {
            toast.success('Konto erfolgreich erstellt!');
          }
          navigate(from, { replace: true });
        }
      }
    } catch (err) {
      toast.error(err.message || 'Fehler beim Anmelden.');
    } finally {
      setLoading(false);
    }
  };

  // ── Spezial-Modi ohne Tab-UI ──────────────────────────────────────────────
  if (mode === 'forgot') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Logo />
          <Card><CardContent className="p-6">
            <ForgotPasswordForm onBack={() => setMode('login')} />
          </CardContent></Card>
          <FooterLinks />
        </div>
      </div>
    );
  }

  if (mode === 'verify') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Logo />
          <Card><CardContent className="p-6">
            <VerifyEmailHint email={registeredEmail} onBack={() => setMode('login')} />
          </CardContent></Card>
          <FooterLinks />
        </div>
      </div>
    );
  }

  // ── Login / Register ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Logo />

        {isGuest && from !== '/' && (
          <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-xl flex items-start gap-2 text-sm">
            <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <p className="text-primary">
              Du bist derzeit als Gast angemeldet. Bitte erstelle ein Konto oder melde dich an, um fortzufahren.
            </p>
          </div>
        )}

        <Card>
          <CardContent className="p-6">
            <div className="flex rounded-xl bg-muted p-1 mb-6">
              {[
                { key: 'login', label: 'Anmelden' },
                { key: 'register', label: 'Registrieren' },
              ].map(m => (
                <button key={m.key} type="button" onClick={() => setMode(m.key)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === m.key ? 'bg-background shadow text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
                  {m.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <Label htmlFor="full_name">Vollständiger Name *</Label>
                  <div className="relative mt-1.5">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input id="full_name" placeholder="Max Mustermann" value={form.full_name}
                      onChange={e => set('full_name', e.target.value)} className="pl-10 h-12 rounded-xl"
                      autoComplete="name" />
                  </div>
                </div>
              )}

              <div>
                <Label htmlFor="email">E-Mail *</Label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="email" type="email" placeholder="max@beispiel.de" value={form.email}
                    onChange={e => set('email', e.target.value)} className="pl-10 h-12 rounded-xl"
                    autoComplete="email" />
                </div>
              </div>

              <div>
                <Label htmlFor="password">Passwort *</Label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input id="password" type={showPw ? 'text' : 'password'} placeholder="••••••••"
                    value={form.password} onChange={e => set('password', e.target.value)}
                    className="pl-10 pr-10 h-12 rounded-xl"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'} />
                  <button type="button" onClick={() => setShowPw(p => !p)}
                    aria-label={showPw ? 'Passwort verbergen' : 'Passwort anzeigen'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === 'register' && form.password && <PasswordStrength password={form.password} />}
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <Label htmlFor="password2">Passwort bestätigen *</Label>
                    <div className="relative mt-1.5">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input id="password2" type={showPw2 ? 'text' : 'password'} placeholder="••••••••"
                        value={form.password2} onChange={e => set('password2', e.target.value)}
                        className={`pl-10 pr-10 h-12 rounded-xl ${form.password2 && form.password !== form.password2 ? 'border-red-400' : ''}`}
                        autoComplete="new-password" />
                      <button type="button" onClick={() => setShowPw2(p => !p)}
                        aria-label={showPw2 ? 'Passwort verbergen' : 'Passwort anzeigen'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPw2 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {form.password2 && form.password !== form.password2 && (
                      <p className="text-xs text-red-500 mt-1">Passwörter stimmen nicht überein.</p>
                    )}
                  </div>

                  <div className="space-y-3 pt-1">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" checked={form.agb} onChange={e => set('agb', e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-primary shrink-0" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Ich habe die{' '}
                        <Link to="/agb" target="_blank" className="text-primary underline">AGB</Link>{' '}
                        gelesen und akzeptiere sie. *
                      </span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" checked={form.datenschutz} onChange={e => set('datenschutz', e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-primary shrink-0" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Ich habe die{' '}
                        <Link to="/datenschutz" target="_blank" className="text-primary underline">Datenschutzerklärung</Link>{' '}
                        gelesen und stimme der Verarbeitung meiner Daten zu. *
                      </span>
                    </label>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="text-right -mt-1">
                  <button type="button" onClick={() => setMode('forgot')}
                    className="text-xs text-primary hover:underline">
                    Passwort vergessen?
                  </button>
                </div>
              )}

              <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold gap-2" disabled={loading}>
                {loading
                  ? <Loader2 className="w-5 h-5 animate-spin" />
                  : (<><LogIn className="w-5 h-5" />{mode === 'login' ? 'Anmelden' : 'Konto erstellen'}</>)
                }
              </Button>
            </form>
          </CardContent>
        </Card>

        <FooterLinks />
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="text-center mb-8">
      <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg">
        <span className="text-primary-foreground font-black text-3xl">H</span>
      </div>
      <h1 className="text-3xl font-extrabold text-foreground">HilfeNebenan</h1>
      <p className="text-muted-foreground mt-1">Nachbarschaftshilfe, einfach gemacht.</p>
    </div>
  );
}

function FooterLinks() {
  return (
    <>
      <p className="text-center text-xs text-muted-foreground mt-6">
        Mit der Nutzung stimmst du unseren{' '}
        <Link to="/agb" className="text-primary underline">Nutzungsbedingungen</Link>{' '}
        und der{' '}
        <Link to="/datenschutz" className="text-primary underline">Datenschutzerklärung</Link>{' '}
        zu.
      </p>
      <div className="text-center mt-4">
        <Link to="/" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
          Zurück zur Startseite
        </Link>
      </div>
      <div className="text-center mt-5">
        <span className="inline-block text-[10px] font-mono text-muted-foreground/50 bg-muted px-2 py-0.5 rounded-full border border-border/40 select-none">
          {APP_VERSION}
        </span>
      </div>
    </>
  );
}

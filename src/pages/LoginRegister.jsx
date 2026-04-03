import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button, Input, Label, Card, CardContent } from '@/components/ui/index';
import { Loader2, Mail, Lock, User, Eye, EyeOff, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { requestLocation } from '@/api/localStore';
import { DEMO_LOGIN_ENABLED, loginWithDemoAccount } from '@/demo/demoLogin';

function PasswordStrength({ password }) {
  const checks = [
    { label: 'Mindestens 8 Zeichen', ok: password.length >= 8 },
    { label: 'Großbuchstabe (A–Z)', ok: /[A-Z]/.test(password) },
    { label: 'Zahl (0–9)', ok: /[0-9]/.test(password) },
    { label: 'Sonderzeichen (!@#...)', ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500'];
  return (
    <div className="mt-2 space-y-1.5">
      <div className="flex gap-1">
        {[0,1,2,3].map(i => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < score ? colors[score-1] : 'bg-muted'}`} />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
        {checks.map(c => (
          <span key={c.label} className={`flex items-center gap-1 text-[11px] ${c.ok ? 'text-green-600' : 'text-muted-foreground'}`}>
            {c.ok ? <CheckCircle className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
            {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function LoginRegister() {
  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [form, setForm] = useState({
    email: '', password: '', password2: '', full_name: '',
    agb: false, datenschutz: false, age: false,
  });
  const { login, register, updateUser } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const passwordOk = form.password.length >= 8 &&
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
      if (!form.age) { toast.error('Bitte bestätige, dass du mindestens 16 Jahre alt bist.'); return; }
    }
    setLoading(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register({ email: form.email, password: form.password, full_name: form.full_name });
        try {
          const loc = await requestLocation();
          await updateUser({ location_lat: loc.lat, location_lng: loc.lng });
          toast.success('Standort gespeichert!');
        } catch {
          toast.info('Standort kann später im Profil aktiviert werden.');
        }
      }
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Fehler beim Anmelden.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    try {
      await loginWithDemoAccount({ login, register });
      toast.success('Demo-Login aktiv.');
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Demo-Login fehlgeschlagen.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-primary-foreground font-black text-3xl">H</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground">HilfeNebenan</h1>
          <p className="text-muted-foreground mt-1">Nachbarschaftshilfe, einfach gemacht.</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <div className="flex rounded-xl bg-muted p-1 mb-6">
              {['login','register'].map(m => (
                <button key={m} onClick={() => setMode(m)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mode === m ? 'bg-background shadow text-foreground' : 'text-muted-foreground'}`}>
                  {m === 'login' ? 'Anmelden' : 'Registrieren'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <Label>Vollständiger Name *</Label>
                  <div className="relative mt-1.5">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Max Mustermann" value={form.full_name}
                      onChange={e => set('full_name', e.target.value)} className="pl-10 h-12 rounded-xl" />
                  </div>
                </div>
              )}

              <div>
                <Label>E-Mail *</Label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type="email" placeholder="max@beispiel.de" value={form.email}
                    onChange={e => set('email', e.target.value)} className="pl-10 h-12 rounded-xl" />
                </div>
              </div>

              <div>
                <Label>Passwort *</Label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input type={showPw ? 'text' : 'password'} placeholder="••••••••" value={form.password}
                    onChange={e => set('password', e.target.value)} className="pl-10 pr-10 h-12 rounded-xl" />
                  <button type="button" onClick={() => setShowPw(p => !p)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === 'register' && form.password && <PasswordStrength password={form.password} />}
              </div>

              {mode === 'register' && (
                <>
                  <div>
                    <Label>Passwort bestätigen *</Label>
                    <div className="relative mt-1.5">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type={showPw2 ? 'text' : 'password'} placeholder="••••••••" value={form.password2}
                        onChange={e => set('password2', e.target.value)}
                        className={`pl-10 pr-10 h-12 rounded-xl ${form.password2 && form.password !== form.password2 ? 'border-red-400' : ''}`} />
                      <button type="button" onClick={() => setShowPw2(p => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPw2 ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {form.password2 && form.password !== form.password2 && (
                      <p className="text-xs text-red-500 mt-1">Passwörter stimmen nicht überein.</p>
                    )}
                  </div>

                  {/* Consents */}
                  <div className="space-y-3 pt-1">
                    <label className="flex items-start gap-3 cursor-pointer group">
                      <input type="checkbox" checked={form.agb} onChange={e => set('agb', e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-primary" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Ich akzeptiere die{' '}
                        <Link to="/agb" target="_blank" className="text-primary underline">AGB</Link>. *
                      </span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" checked={form.datenschutz} onChange={e => set('datenschutz', e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-primary" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Ich habe die{' '}
                        <Link to="/datenschutz" target="_blank" className="text-primary underline">Datenschutzerklärung</Link>{' '}
                        gelesen und stimme der Verarbeitung meiner Daten zu. *
                      </span>
                    </label>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" checked={form.age} onChange={e => set('age', e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-primary" />
                      <span className="text-xs text-muted-foreground leading-relaxed">
                        Ich bestätige, dass ich mindestens 16 Jahre alt bin (oder die Einwilligung meiner Erziehungsberechtigten vorliegt). *
                      </span>
                    </label>
                  </div>
                </>
              )}

              {mode === 'login' && (
                <div className="text-right">
                  <button type="button" onClick={() => toast.info('Passwort-Reset: In der Produktionsversion wird hier ein Reset-Link per E-Mail verschickt.')}
                    className="text-xs text-primary hover:underline">
                    Passwort vergessen?
                  </button>
                </div>
              )}

              <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold" disabled={loading}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (mode === 'login' ? 'Anmelden' : 'Konto erstellen')}
              </Button>

              {/* DEMO LOGIN START */}
              {mode === 'login' && DEMO_LOGIN_ENABLED && (
                <div className="space-y-3">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-border" />
                    </div>
                    <div className="relative flex justify-center text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                      <span className="bg-card px-3">Demo</span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full h-12 rounded-xl"
                    onClick={handleDemoLogin}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Ohne Login fortfahren'}
                  </Button>
                  <p className="text-center text-xs text-muted-foreground">
                    Temporärer Demo-Bypass. Entfernen: Import und diesen Block löschen.
                  </p>
                </div>
              )}
              {/* DEMO LOGIN END */}
            </form>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Mit der Nutzung stimmst du unseren{' '}
          <Link to="/agb" className="text-primary underline">Nutzungsbedingungen</Link> zu.
        </p>
      </div>
    </div>
  );
}

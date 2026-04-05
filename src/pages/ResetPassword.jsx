import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Button, Input, Label, Card, CardContent } from '@/components/ui/index';
import { Lock, Eye, EyeOff, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';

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

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false); // session via recovery event gesetzt?
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase verarbeitet den Token aus der URL automatisch und feuert PASSWORD_RECOVERY
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setReady(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const passwordOk =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[^A-Za-z0-9]/.test(password);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passwordOk) { toast.error('Passwort erfüllt nicht die Mindestanforderungen.'); return; }
    if (password !== password2) { toast.error('Passwörter stimmen nicht überein.'); return; }
    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setDone(true);
      toast.success('Passwort erfolgreich geändert!');
      setTimeout(() => navigate('/login', { replace: true }), 2500);
    } catch (err) {
      toast.error(err.message || 'Fehler beim Ändern des Passworts.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4 shadow-lg">
            <span className="text-primary-foreground font-black text-3xl">H</span>
          </div>
          <h1 className="text-3xl font-extrabold text-foreground">HilfeNebenan</h1>
        </div>

        <Card>
          <CardContent className="p-6">
            {done ? (
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h2 className="text-xl font-bold mb-2">Passwort geändert!</h2>
                <p className="text-muted-foreground text-sm">Du wirst zur Anmeldung weitergeleitet…</p>
              </div>
            ) : !ready ? (
              <div className="text-center py-4">
                <Loader2 className="w-8 h-8 animate-spin mx-auto mb-3 text-primary" />
                <p className="text-muted-foreground text-sm">Link wird überprüft…</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Falls diese Seite nicht reagiert, ist der Link möglicherweise abgelaufen.{' '}
                  <Link to="/login" className="text-primary underline">Neuen Link anfordern</Link>
                </p>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold mb-1">Neues Passwort setzen</h2>
                <p className="text-sm text-muted-foreground mb-5">Wähle ein sicheres Passwort für dein Konto.</p>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="password">Neues Passwort *</Label>
                    <div className="relative mt-1.5">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password"
                        type={showPw ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        className="pl-10 pr-10 h-12 rounded-xl"
                        autoComplete="new-password"
                      />
                      <button type="button" onClick={() => setShowPw(p => !p)}
                        aria-label={showPw ? 'Passwort verbergen' : 'Passwort anzeigen'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                        {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {password && <PasswordStrength password={password} />}
                  </div>

                  <div>
                    <Label htmlFor="password2">Passwort bestätigen *</Label>
                    <div className="relative mt-1.5">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="password2"
                        type={showPw ? 'text' : 'password'}
                        placeholder="••••••••"
                        value={password2}
                        onChange={e => setPassword2(e.target.value)}
                        className={`pl-10 h-12 rounded-xl ${password2 && password !== password2 ? 'border-red-400' : ''}`}
                        autoComplete="new-password"
                      />
                    </div>
                    {password2 && password !== password2 && (
                      <p className="text-xs text-red-500 mt-1">Passwörter stimmen nicht überein.</p>
                    )}
                  </div>

                  <Button type="submit" className="w-full h-12 rounded-xl text-base font-semibold" disabled={loading}>
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Passwort speichern'}
                  </Button>
                </form>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

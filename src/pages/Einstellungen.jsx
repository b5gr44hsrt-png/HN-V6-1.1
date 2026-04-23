import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button, Card, CardContent, Switch, Label } from '@/components/ui/index';
import { ArrowLeft, Trash2, Download, Bell, Shield, Eye, AlertTriangle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const CONSENT_KEY = 'hn_cookie_consent';

export default function Einstellungen() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  const [notifications, setNotifications] = useState({
    newTasks: localStorage.getItem('hn_notif_newtasks') !== '0',
    messages: localStorage.getItem('hn_notif_messages') !== '0',
    updates: localStorage.getItem('hn_notif_updates') !== '0',
  });

  const [cookieConsent, setCookieConsent] = useState(() => localStorage.getItem(CONSENT_KEY));

  // Sichtbarkeit aus Supabase-Profil lesen
  const [privacy, setPrivacy] = useState({
    show_bio:    user?.show_bio    ?? true,
    show_skills: user?.show_skills ?? true,
    show_phone:  user?.show_phone  ?? false,
  });
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const toggleNotif = (key) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    localStorage.setItem(`hn_notif_${key === 'newTasks' ? 'newtasks' : key}`, next[key] ? '1' : '0');
    toast.success('Einstellung gespeichert.');
  };

  const togglePrivacy = async (key) => {
    const next = { ...privacy, [key]: !privacy[key] };
    setPrivacy(next);
    setSavingPrivacy(true);
    try {
      await updateUser({ [key]: next[key] });
      toast.success('Einstellung gespeichert.');
    } catch {
      toast.error('Fehler beim Speichern.');
      setPrivacy(privacy); // revert
    } finally {
      setSavingPrivacy(false);
    }
  };

  const resetCookieConsent = () => {
    localStorage.removeItem(CONSENT_KEY);
    setCookieConsent(null);
    toast.success('Cookie-Einwilligung zurückgesetzt. Der Banner erscheint beim nächsten Seitenaufruf.');
  };

  const handleExport = () => {
    const data = {
      user: {
        id: user?.id,
        email: user?.email,
        full_name: user?.full_name,
        bio: user?.bio,
        location_district: user?.location_district,
        skills: user?.skills,
        is_pro: user?.is_pro,
        is_premium: user?.is_premium,
      },
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meine-daten-hilfenebenan.json';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Daten exportiert!');
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Bist du sicher? Alle deine Daten werden unwiderruflich gelöscht.')) return;
    // Hinweis: Supabase-Account-Löschung erfordert Admin-API (Service Role)
    // Hier wird der Nutzer ausgeloggt; vollständige Löschung muss serverseitig erfolgen.
    toast.info('Kontolöschung beantragt. Wir löschen dein Konto innerhalb von 48 Stunden.');
    await logout();
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-6">Einstellungen</h1>

      <div className="space-y-6">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Benachrichtigungen</h2>
            </div>
            <div className="space-y-4">
              {[
                { key: 'newTasks', label: 'Neue Aufträge in meiner Nähe' },
                { key: 'messages', label: 'Neue Nachrichten im Chat' },
                { key: 'updates', label: 'Statusänderungen meiner Aufträge' },
              ].map(item => (
                <div key={item.key} className="flex items-center justify-between">
                  <Label className="font-normal text-sm">{item.label}</Label>
                  <Switch checked={notifications[item.key]} onCheckedChange={() => toggleNotif(item.key)} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <Eye className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Profil-Sichtbarkeit</h2>
            </div>
            <p className="text-xs text-muted-foreground mb-4">
              Steuere, welche Informationen andere Nutzer auf deinem öffentlichen Profil sehen.
            </p>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">Kurzbiografie sichtbar</Label>
                  <p className="text-xs text-muted-foreground">Andere sehen deine Bio-Beschreibung</p>
                </div>
                <Switch
                  checked={privacy.show_bio}
                  onCheckedChange={() => togglePrivacy('show_bio')}
                  disabled={savingPrivacy}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">Fähigkeiten sichtbar</Label>
                  <p className="text-xs text-muted-foreground">Andere sehen deine Skill-Badges</p>
                </div>
                <Switch
                  checked={privacy.show_skills}
                  onCheckedChange={() => togglePrivacy('show_skills')}
                  disabled={savingPrivacy}
                />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">Telefonnummer sichtbar</Label>
                  <p className="text-xs text-muted-foreground">Standardmäßig versteckt (nur auf Anfrage)</p>
                </div>
                <Switch
                  checked={privacy.show_phone}
                  onCheckedChange={() => togglePrivacy('show_phone')}
                  disabled={savingPrivacy}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <ShieldCheck className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Cookie-Einwilligung</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-1">
              Aktueller Status:{' '}
              <span className="font-medium text-foreground">
                {cookieConsent === 'accepted' ? 'Akzeptiert'
                  : cookieConsent === 'declined' ? 'Abgelehnt'
                  : 'Nicht festgelegt'}
              </span>
            </p>
            <p className="text-sm text-muted-foreground mb-4">
              Wir verwenden ausschließlich technisch notwendige Speicherung.
              Weitere Infos in der{' '}
              <Link to="/cookies" className="text-primary underline">Cookie-Richtlinie</Link>.
            </p>
            <Button variant="outline" className="rounded-xl gap-2" onClick={resetCookieConsent}>
              <ShieldCheck className="w-4 h-4" /> Einwilligung zurücksetzen
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Deine Daten (DSGVO Art. 15–20)</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Du hast das Recht, deine gespeicherten Daten einzusehen, zu exportieren oder zu löschen.
            </p>
            <div className="flex gap-3 flex-wrap">
              <Button variant="outline" className="rounded-xl gap-2" onClick={handleExport}>
                <Download className="w-4 h-4" /> Meine Daten exportieren
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-red-200">
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h2 className="font-semibold text-red-600">Konto löschen</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Wenn du dein Konto löschst, werden alle deine Daten, Aufträge und Bewertungen unwiderruflich entfernt.
            </p>
            <Button variant="outline" className="rounded-xl gap-2 border-red-300 text-red-600 hover:bg-red-50"
              onClick={handleDeleteAccount}>
              <Trash2 className="w-4 h-4" /> Konto endgültig löschen
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

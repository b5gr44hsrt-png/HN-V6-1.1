import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button, Card, CardContent, Switch, Label } from '@/components/ui/index';
import { ArrowLeft, Trash2, Download, Bell, Shield, Eye, AlertTriangle, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

const CONSENT_KEY = 'hn_cookie_consent';

export default function Einstellungen() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [notifications, setNotifications] = useState({
    newTasks: localStorage.getItem('hn_notif_newtasks') !== '0',
    messages: localStorage.getItem('hn_notif_messages') !== '0',
    updates: localStorage.getItem('hn_notif_updates') !== '0',
  });

  const [cookieConsent, setCookieConsent] = useState(() => localStorage.getItem(CONSENT_KEY));

  const [privacy, setPrivacy] = useState({
    hideHelped: localStorage.getItem('hn_hide_helped') === '1',
    hidePhone: localStorage.getItem('hn_hide_phone') === '1',
  });

  const toggleNotif = (key) => {
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);
    localStorage.setItem(`hn_notif_${key === 'newTasks' ? 'newtasks' : key}`, next[key] ? '1' : '0');
    toast.success('Einstellung gespeichert.');
  };

  const togglePrivacy = (key) => {
    const next = { ...privacy, [key]: !privacy[key] };
    setPrivacy(next);
    localStorage.setItem(key === 'hideHelped' ? 'hn_hide_helped' : 'hn_hide_phone', next[key] ? '1' : '0');
    toast.success('Einstellung gespeichert.');
  };

  const resetCookieConsent = () => {
    localStorage.removeItem(CONSENT_KEY);
    setCookieConsent(null);
    toast.success('Cookie-Einwilligung zurückgesetzt. Der Banner erscheint beim nächsten Seitenaufruf.');
  };

  const handleExport = () => {
    const allUsers = JSON.parse(localStorage.getItem('hn_users') || '[]');
    const currentUserData = allUsers.find(u => u.email === user?.email);
    const safeUser = currentUserData ? { ...currentUserData } : null;
    if (safeUser) {
      delete safeUser.password;
      delete safeUser.password_hash;
      delete safeUser.password_salt;
    }
    const data = {
      user: safeUser,
      tasks: JSON.parse(localStorage.getItem('hn_tasks') || '[]').filter(t => t.created_by === user?.email),
      reviews: JSON.parse(localStorage.getItem('hn_reviews') || '[]').filter(r => r.reviewer_email === user?.email || r.reviewed_email === user?.email),
      messages: JSON.parse(localStorage.getItem('hn_messages') || '[]').filter(m => m.sender_email === user?.email || m.receiver_email === user?.email),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'meine-daten-hilfenebenan.json'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Daten exportiert!');
  };

  const handleDeleteAccount = () => {
    if (!confirm('Bist du sicher? Alle deine Daten werden unwiderruflich gelöscht.')) return;
    const email = user?.email;
    if (!email) return;
    const users = JSON.parse(localStorage.getItem('hn_users') || '[]');
    localStorage.setItem('hn_users', JSON.stringify(users.filter(u => u.email !== email)));
    const tasks = JSON.parse(localStorage.getItem('hn_tasks') || '[]');
    localStorage.setItem('hn_tasks', JSON.stringify(tasks.filter(t => t.created_by !== email)));
    const reviews = JSON.parse(localStorage.getItem('hn_reviews') || '[]');
    localStorage.setItem('hn_reviews', JSON.stringify(reviews.filter(r => r.reviewer_email !== email && r.reviewed_email !== email)));
    const messages = JSON.parse(localStorage.getItem('hn_messages') || '[]');
    localStorage.setItem('hn_messages', JSON.stringify(messages.filter(m => m.sender_email !== email && m.receiver_email !== email)));
    ['hn_hide_helped', 'hn_hide_phone', 'hn_notif_newtasks', 'hn_notif_messages', 'hn_notif_updates', 'hn_onboarded'].forEach(k => localStorage.removeItem(k));
    logout();
    toast.success('Konto gelöscht.');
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
            <div className="flex items-center gap-2 mb-4">
              <Eye className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Privatsphäre</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">„Geholfen"-Zahl verstecken</Label>
                  <p className="text-xs text-muted-foreground">Andere sehen nicht, wie oft du geholfen hast</p>
                </div>
                <Switch checked={privacy.hideHelped} onCheckedChange={() => togglePrivacy('hideHelped')} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">Telefonnummer nur auf Anfrage</Label>
                  <p className="text-xs text-muted-foreground">Nur nach persönlicher Freigabe sichtbar</p>
                </div>
                <Switch checked={privacy.hidePhone} onCheckedChange={() => togglePrivacy('hidePhone')} />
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

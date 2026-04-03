import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { auth } from '@/api/localStore';
import { Button, Card, CardContent, Switch, Label } from '@/components/ui/index';
import { ArrowLeft, Trash2, Download, Bell, Shield, Eye, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

export default function Einstellungen() {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();

  const [notifications, setNotifications] = useState({
    newTasks: !!user?.notif_new_tasks,
    messages: !!user?.notif_messages,
    updates: !!user?.notif_updates,
  });

  const [privacy, setPrivacy] = useState({
    hideHelped: !!user?.hide_helped,
    hidePhone: !!user?.hide_phone,
  });

  const toggleNotif = async (key) => {
    const previous = notifications;
    const next = { ...notifications, [key]: !notifications[key] };
    setNotifications(next);

    try {
      await updateUser({
        [key === 'newTasks' ? 'notif_new_tasks' : key === 'messages' ? 'notif_messages' : 'notif_updates']: next[key],
      });
      toast.success('Einstellung gespeichert.');
    } catch (error) {
      setNotifications(previous);
      toast.error(error.message || 'Einstellung konnte nicht gespeichert werden.');
    }
  };

  const togglePrivacy = async (key) => {
    const previous = privacy;
    const next = { ...privacy, [key]: !privacy[key] };
    setPrivacy(next);

    try {
      await updateUser({
        [key === 'hideHelped' ? 'hide_helped' : 'hide_phone']: next[key],
      });
      toast.success('Einstellung gespeichert.');
    } catch (error) {
      setPrivacy(previous);
      toast.error(error.message || 'Einstellung konnte nicht gespeichert werden.');
    }
  };

  const handleExport = async () => {
    try {
      const data = await auth.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'meine-daten-hilfenebenan.json';
      a.click();
      toast.success('Daten exportiert!');
    } catch (error) {
      toast.error(error.message || 'Daten konnten nicht exportiert werden.');
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Bist du sicher? Alle deine Daten werden unwiderruflich geloescht.')) return;

    try {
      await auth.deleteAccount();
      await logout();
      toast.success('Konto geloescht.');
    } catch (error) {
      toast.error(error.message || 'Konto konnte nicht geloescht werden.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurueck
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
                { key: 'newTasks', label: 'Neue Auftraege in meiner Naehe' },
                { key: 'messages', label: 'Neue Nachrichten im Chat' },
                { key: 'updates', label: 'Statusaenderungen meiner Auftraege' },
              ].map((item) => (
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
              <h2 className="font-semibold">Privatsphaere</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">"Geholfen"-Zahl verstecken</Label>
                  <p className="text-xs text-muted-foreground">Andere sehen nicht, wie oft du geholfen hast</p>
                </div>
                <Switch checked={privacy.hideHelped} onCheckedChange={() => togglePrivacy('hideHelped')} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-normal text-sm">Telefonnummer nur auf Anfrage</Label>
                  <p className="text-xs text-muted-foreground">Nur nach persoenlicher Freigabe sichtbar</p>
                </div>
                <Switch checked={privacy.hidePhone} onCheckedChange={() => togglePrivacy('hidePhone')} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <Shield className="w-5 h-5 text-primary" />
              <h2 className="font-semibold">Deine Daten (DSGVO Art. 15-20)</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Du hast das Recht, deine gespeicherten Daten einzusehen, zu exportieren oder zu loeschen.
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
              <h2 className="font-semibold text-red-600">Konto loeschen</h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Wenn du dein Konto loeschst, werden alle deine Daten, Auftraege und Bewertungen unwiderruflich entfernt.
            </p>
            <Button
              variant="outline"
              className="rounded-xl gap-2 border-red-300 text-red-600 hover:bg-red-50"
              onClick={handleDeleteAccount}
            >
              <Trash2 className="w-4 h-4" /> Konto endgueltig loeschen
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Card, CardContent, Input, Label, Textarea } from '@/components/ui/index';
import { ArrowLeft, Mail, Send, CheckCircle, HelpCircle, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const TOPICS = [
  { value: 'allgemein', label: '💬 Allgemeine Frage' },
  { value: 'technisch', label: '🔧 Technisches Problem' },
  { value: 'zahlung', label: '💳 Zahlung / Abrechnung' },
  { value: 'streit', label: '⚖️ Streitfall / Beschwerde' },
  { value: 'datenschutz', label: '🔒 Datenschutz / Datenauskunft' },
  { value: 'missbrauch', label: '🚨 Missbrauch melden' },
];

export default function Kontakt() {
  const navigate = useNavigate();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', topic: 'allgemein', message: '' });
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Bitte fülle alle Pflichtfelder aus.'); return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setSent(true);
    } catch {
      toast.error('Fehler beim Senden. Bitte schreib uns direkt an support@hilfenebenan.de');
    } finally {
      setLoading(false);
    }
  };

  if (sent) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
      <h2 className="text-2xl font-bold mb-2">Nachricht gesendet!</h2>
      <p className="text-muted-foreground mb-6">Wir melden uns innerhalb von 1–2 Werktagen bei dir.</p>
      <Button onClick={() => navigate('/')} className="rounded-xl">Zur Startseite</Button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-2">Kontakt & Support</h1>
      <p className="text-muted-foreground mb-8">Wir helfen dir gerne weiter.</p>

      <div className="grid grid-cols-2 gap-3 mb-8">
        {[
          { icon: HelpCircle, label: 'FAQ lesen', action: () => navigate('/faq') },
          { icon: AlertCircle, label: 'Missbrauch melden', action: () => set('topic', 'missbrauch') },
        ].map(item => (
          <button key={item.label} onClick={item.action}
            className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card hover:border-primary/50 transition-colors text-left">
            <item.icon className="w-5 h-5 text-primary shrink-0" />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Name *</Label>
                <Input className="mt-1.5 h-12 rounded-xl" placeholder="Max Mustermann"
                  value={form.name} onChange={e => set('name', e.target.value)} />
              </div>
              <div>
                <Label>E-Mail *</Label>
                <Input type="email" className="mt-1.5 h-12 rounded-xl" placeholder="max@beispiel.de"
                  value={form.email} onChange={e => set('email', e.target.value)} />
              </div>
            </div>
            <div>
              <Label>Thema</Label>
              <select value={form.topic} onChange={e => set('topic', e.target.value)}
                className="w-full mt-1.5 h-12 rounded-xl border border-input bg-background px-3 text-sm">
                {TOPICS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
            <div>
              <Label>Nachricht *</Label>
              <Textarea className="mt-1.5 rounded-xl min-h-[140px]"
                placeholder="Beschreibe dein Anliegen..."
                value={form.message} onChange={e => set('message', e.target.value)} />
            </div>
            <Button type="submit" className="w-full h-12 rounded-xl gap-2" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> Nachricht senden</>}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-6 flex items-center gap-2 justify-center text-sm text-muted-foreground">
        <Mail className="w-4 h-4" />
        <span>Oder direkt: <a href="mailto:support@hilfenebenan.de" className="text-primary underline">support@hilfenebenan.de</a></span>
      </div>
    </div>
  );
}

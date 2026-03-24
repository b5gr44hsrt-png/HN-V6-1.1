import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { Button, Input } from '@/components/ui/index';
import { MapPin, LocateFixed, Loader2, ArrowRight, Shield, CheckCircle } from 'lucide-react';
import { requestLocation } from '@/api/localStore';
import { toast } from 'sonner';

const STEPS = ['willkommen', 'standort', 'fertig'];

export default function Onboarding() {
  const navigate = useNavigate();
  const { updateUser } = useAuth();
  const [step, setStep] = useState(0);
  const [locating, setLocating] = useState(false);
  const [manualDistrict, setManualDistrict] = useState('');
  const [locationDone, setLocationDone] = useState(false);

  const handleGPS = async () => {
    setLocating(true);
    try {
      const loc = await requestLocation();
      await updateUser({ location_lat: loc.lat, location_lng: loc.lng });
      toast.success('Standort gespeichert!');
      setLocationDone(true);
      setTimeout(() => setStep(2), 800);
    } catch {
      toast.error('GPS nicht verfügbar. Bitte gib deinen Stadtteil manuell ein.');
    } finally {
      setLocating(false);
    }
  };

  const handleManual = async () => {
    if (!manualDistrict.trim()) { toast.error('Bitte gib deinen Stadtteil ein.'); return; }
    await updateUser({ location_district: manualDistrict.trim() });
    setLocationDone(true);
    setStep(2);
  };

  const handleSkip = () => {
    toast.info('Du kannst deinen Standort später im Profil einstellen.');
    setStep(2);
  };

  const handleFinish = () => {
    localStorage.setItem('hn_onboarded', '1');
    navigate('/');
  };

  if (step === 0) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-3xl bg-primary flex items-center justify-center mx-auto mb-6 shadow-xl">
          <span className="text-primary-foreground font-black text-4xl">H</span>
        </div>
        <h1 className="text-3xl font-extrabold text-foreground mb-3">Willkommen bei HilfeNebenan!</h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          Finde Hilfe in deiner Nachbarschaft oder verdiene dir etwas dazu. Wir zeigen dir kurz, wie es funktioniert.
        </p>
        <div className="space-y-3 mb-8 text-left">
          {[
            { icon: '📋', title: 'Auftrag erstellen', desc: 'Beschreibe was du brauchst und wie viel du zahlen möchtest.' },
            { icon: '🤝', title: 'Helfer finden', desc: 'Nachbarn in deiner Nähe sehen deinen Auftrag und können ihn annehmen.' },
            { icon: '⭐', title: 'Bewertung abgeben', desc: 'Nach Abschluss bewertet ihr euch gegenseitig.' },
          ].map(item => (
            <div key={item.title} className="flex items-start gap-3 p-4 bg-secondary rounded-2xl">
              <span className="text-2xl">{item.icon}</span>
              <div>
                <p className="font-semibold text-sm text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
        <Button className="w-full h-12 rounded-xl text-base gap-2" onClick={() => setStep(1)}>
          Los geht's <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );

  if (step === 1) return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <MapPin className="w-8 h-8 text-primary" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Wo bist du?</h2>
        <p className="text-muted-foreground mb-2 leading-relaxed">
          Mit deinem Standort zeigen wir dir Aufträge in deiner Nähe.
        </p>
        <div className="flex items-center gap-2 justify-center mb-8 text-xs text-muted-foreground">
          <Shield className="w-3 h-3" />
          <span>Dein genauer Standort wird nie öffentlich angezeigt.</span>
        </div>

        <div className="space-y-3 mb-4">
          <Button className="w-full h-12 rounded-xl gap-2" onClick={handleGPS} disabled={locating}>
            {locating ? <Loader2 className="w-5 h-5 animate-spin" /> : <LocateFixed className="w-5 h-5" />}
            {locating ? 'Standort wird ermittelt…' : 'GPS-Standort verwenden'}
          </Button>
        </div>

        <div className="relative mb-4">
          <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-border" /></div>
          <div className="relative flex justify-center"><span className="bg-background px-3 text-xs text-muted-foreground">oder manuell eingeben</span></div>
        </div>

        <div className="flex gap-2 mb-6">
          <Input
            placeholder="z.B. Berlin-Kreuzberg"
            value={manualDistrict}
            onChange={e => setManualDistrict(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleManual()}
            className="rounded-xl h-12"
          />
          <Button variant="outline" className="rounded-xl h-12 px-4" onClick={handleManual}>
            OK
          </Button>
        </div>

        <button onClick={handleSkip} className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-2">
          Später einstellen
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-500" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Alles bereit! 🎉</h2>
        <p className="text-muted-foreground mb-8">
          {locationDone
            ? 'Dein Standort ist gespeichert. Du siehst jetzt Aufträge in deiner Nähe.'
            : 'Du kannst deinen Standort jederzeit im Profil einstellen.'}
        </p>
        <Button className="w-full h-12 rounded-xl text-base" onClick={handleFinish}>
          Zur App starten
        </Button>
      </div>
    </div>
  );
}

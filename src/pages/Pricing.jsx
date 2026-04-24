import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button, Card, CardContent } from '@/components/ui/index';
import { Zap, Star, Crown, CheckCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { pricing } from '@/api/localStore';
import { useAuth } from '@/lib/AuthContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

async function startCheckout({ plan }) {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Nicht eingeloggt');
  const res = await fetch('/api/stripe/checkout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({ plan }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Checkout fehlgeschlagen');
  return data.url;
}

export default function Pricing() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [loading, setLoading] = useState(null); // 'pro' | 'premium' | 'boost' | null

  useEffect(() => {
    const result = searchParams.get('checkout');
    if (result === 'success') {
      toast.success('Zahlung erfolgreich! Dein Plan wird in Kürze aktiviert.');
    } else if (result === 'canceled') {
      toast.info('Zahlung abgebrochen.');
    }
  }, [searchParams]);

  const handleBuy = async (plan) => {
    if (!user) {
      toast.error('Bitte zuerst einloggen.');
      navigate('/login');
      return;
    }
    setLoading(plan);
    try {
      const url = await startCheckout({ plan });
      window.location.href = url;
    } catch (err) {
      toast.error(err.message);
      setLoading(null);
    }
  };

  const isCurrentPro = user?.is_pro && !user?.is_premium;
  const isCurrentPremium = user?.is_premium;

  const boostFeatures = [
    'Ganz oben in der Auftragsliste angezeigt',
    'Orange „Express"-Banner auf dem Auftrag',
    'Push-Benachrichtigung an nahe Helfer',
    '3× mehr Sichtbarkeit für 7 Tage',
  ];

  const proFeatures = [
    'Verifiziertes Pro-Badge im Profil',
    'Unbegrenzte Kontaktanfragen',
    'Zuerst bei neuen Aufträgen benachrichtigt',
    'Erweiterte Profilseite',
    'Prioritäts-Support',
  ];

  const premiumFeatures = [
    'Alles aus Pro inklusive',
    'Keine Werbung auf der Plattform',
    'Detaillierte Statistiken (Aufrufe, Anfragen)',
    'Exklusives Premium-Badge 👑',
    'Monatlicher Boost-Credit (1× kostenlos)',
    'Früher Zugang zu neuen Features',
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>

      <div className="text-center mb-10">
        <h1 className="text-3xl font-extrabold text-foreground mb-3">Mehr erreichen mit HilfeNebenan</h1>
        <p className="text-muted-foreground text-lg">Einfache, faire Preise. Keine versteckten Kosten.</p>
      </div>

      <Card className="border-2 border-accent/30 mb-6">
        <CardContent className="p-6 md:flex md:items-center md:gap-8">
          <div className="md:w-2/3">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-2xl bg-accent/20 flex items-center justify-center">
                <Zap className="w-6 h-6 text-accent" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Auftrag boosten</h2>
                <p className="text-sm text-muted-foreground">Einmalig · 7 Tage Laufzeit</p>
              </div>
            </div>
            <ul className="space-y-1.5 mb-4 md:mb-0">
              {boostFeatures.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-accent shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="md:w-1/3 text-center mt-4 md:mt-0">
            <p className="text-4xl font-extrabold text-foreground mb-1">{pricing.BOOST_PRICE_EUR} €</p>
            <p className="text-xs text-muted-foreground mb-4">pro Boost</p>
            <Button
              className="w-full rounded-xl h-11 bg-accent hover:bg-accent/90 text-accent-foreground"
              onClick={() => handleBuy('boost')}
              disabled={loading === 'boost'}
            >
              {loading === 'boost' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Auftrag boosten'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className={`border-2 relative ${isCurrentPro ? 'border-primary' : 'border-primary/30'}`}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
            FÜR HELFER
          </div>
          <CardContent className="p-6">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
              <Star className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-xl font-bold mb-1">Pro-Mitglied</h2>
            <p className="text-3xl font-extrabold text-foreground mb-1">{pricing.PRO_PRICE_EUR} €</p>
            <p className="text-sm text-muted-foreground mb-5">pro Monat · jederzeit kündbar</p>
            <ul className="space-y-2 mb-6">
              {proFeatures.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-primary shrink-0" /> {f}
                </li>
              ))}
            </ul>
            {isCurrentPro ? (
              <Button variant="outline" className="w-full rounded-xl h-11" disabled>✓ Aktuelles Abo</Button>
            ) : isCurrentPremium ? (
              <Button variant="outline" className="w-full rounded-xl h-11" disabled>Im Premium enthalten</Button>
            ) : (
              <Button
                className="w-full rounded-xl h-11"
                onClick={() => handleBuy('pro')}
                disabled={loading === 'pro'}
              >
                {loading === 'pro' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Pro werden'}
              </Button>
            )}
          </CardContent>
        </Card>

        <Card className={`border-2 relative ${isCurrentPremium ? 'border-amber-500' : 'border-amber-300'}`}>
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full">
            👑 PREMIUM
          </div>
          <CardContent className="p-6">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 flex items-center justify-center mb-4">
              <Crown className="w-6 h-6 text-amber-600" />
            </div>
            <h2 className="text-xl font-bold mb-1">Premium-Mitglied</h2>
            <p className="text-3xl font-extrabold text-foreground mb-1">{pricing.PREMIUM_PRICE_EUR} €</p>
            <p className="text-sm text-muted-foreground mb-5">pro Monat · jederzeit kündbar</p>
            <ul className="space-y-2 mb-6">
              {premiumFeatures.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-amber-500 shrink-0" /> {f}
                </li>
              ))}
            </ul>
            {isCurrentPremium ? (
              <Button variant="outline" className="w-full rounded-xl h-11 border-amber-300" disabled>👑 Aktuelles Abo</Button>
            ) : (
              <Button
                className="w-full rounded-xl h-11 bg-amber-500 hover:bg-amber-600 text-white"
                onClick={() => handleBuy('premium')}
                disabled={loading === 'premium'}
              >
                {loading === 'premium' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Premium werden'}
              </Button>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 p-4 bg-secondary rounded-2xl text-sm text-muted-foreground text-center">
        <p className="font-semibold text-foreground mb-1">Kostenlos bleibt kostenlos</p>
        <p>Aufträge erstellen, annehmen und bewerten ist dauerhaft gratis.</p>
      </div>

      <div className="mt-4 p-4 border border-amber-200 bg-amber-50 rounded-2xl text-sm">
        <p className="font-semibold text-amber-800 mb-1">⚠️ Steuerlicher Hinweis für Helfer</p>
        <p className="text-amber-700">
          Gelegentliche Nachbarschaftshilfe bis ca. 600 € pro Jahr ist in der Regel steuerlich unproblematisch.
          Bei regelmäßiger oder gewerblicher Tätigkeit können Einkommensteuer- und Sozialversicherungspflichten entstehen.
          Im Zweifel einen Steuerberater konsultieren.
        </p>
      </div>
    </div>
  );
}

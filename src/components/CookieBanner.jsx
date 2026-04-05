import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ShieldCheck, X } from 'lucide-react';

const CONSENT_KEY = 'hn_cookie_consent';

export default function CookieBanner() {
  const [visible, setVisible] = useState(() => localStorage.getItem(CONSENT_KEY) === null);

  const accept = () => {
    localStorage.setItem(CONSENT_KEY, 'accepted');
    setVisible(false);
  };

  const decline = () => {
    localStorage.setItem(CONSENT_KEY, 'declined');
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie-Einwilligung"
      className="fixed bottom-16 md:bottom-0 left-0 right-0 z-[60] bg-card border-t border-border shadow-lg"
    >
      <div className="max-w-7xl mx-auto px-4 py-4 md:px-8">
        <div className="flex flex-col md:flex-row md:items-center gap-4">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              Wir verwenden ausschließlich technisch notwendige Speicherung (localStorage) –
              keine Tracking- oder Werbe-Cookies.{' '}
              <Link to="/cookies" className="text-primary underline hover:no-underline">Cookie-Richtlinie</Link>
              {' '}·{' '}
              <Link to="/datenschutz" className="text-primary underline hover:no-underline">Datenschutzerklärung</Link>
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={decline} className="rounded-lg">
              Ablehnen
            </Button>
            <Button size="sm" onClick={accept} className="rounded-lg">
              Verstanden
            </Button>
            <button
              type="button"
              onClick={decline}
              aria-label="Schließen"
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function Impressum() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-6">Impressum</h1>
      <div className="prose prose-sm text-muted-foreground space-y-4">
        <section>
          <h2 className="text-base font-semibold text-foreground">Angaben gemäß § 5 TMG</h2>
          <p>
            [Dein Name / Firmenname]<br />
            [Straße und Hausnummer]<br />
            [PLZ und Ort]<br />
            Deutschland
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Kontakt</h2>
          <p>
            E-Mail: [deine@email.de]<br />
            Telefon: [optional]
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Umsatzsteuer-ID</h2>
          <p>
            Sofern vorhanden: Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG:<br />
            DE [Nummer]
          </p>
          <p className="text-xs">Kleinunternehmer gemäß § 19 UStG erheben keine Umsatzsteuer und weisen diese daher auch nicht aus.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Verantwortlich für den Inhalt (§ 55 Abs. 2 RStV)</h2>
          <p>[Dein Name], [Adresse wie oben]</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Streitschlichtung</h2>
          <p>
            Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{' '}
            <a href="https://ec.europa.eu/consumers/odr" className="text-primary underline" target="_blank" rel="noreferrer">
              https://ec.europa.eu/consumers/odr
            </a>
          </p>
          <p>Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Haftung für Inhalte</h2>
          <p>
            Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten nach den allgemeinen Gesetzen verantwortlich.
            Nach §§ 8 bis 10 TMG sind wir als Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde Informationen zu überwachen.
          </p>
        </section>
        <p className="text-xs pt-4 border-t border-border">
          ⚠️ Bitte ersetze alle Platzhalter in eckigen Klammern mit deinen echten Angaben, bevor du die App veröffentlichst.
        </p>
      </div>
    </div>
  );
}

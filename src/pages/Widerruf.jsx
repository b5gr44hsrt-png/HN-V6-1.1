import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function Widerruf() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-2">Widerrufsbelehrung</h1>
      <p className="text-xs text-muted-foreground mb-8">
        Stand: {new Date().toLocaleDateString('de-DE')} · Muster-Widerrufsbelehrung gemäß § 356 BGB
      </p>

      <div className="prose prose-sm text-muted-foreground space-y-6">

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Widerrufsrecht</h2>
          <p>
            Sie haben das Recht, binnen <strong className="text-foreground">vierzehn Tagen</strong> ohne
            Angabe von Gründen diesen Vertrag zu widerrufen.
          </p>
          <p className="mt-2">
            Die Widerrufsfrist beträgt vierzehn Tage ab dem Tag des Vertragsabschlusses
            (bei Abonnements: ab dem Tag der Buchung).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            Ausübung des Widerrufsrechts
          </h2>
          <p>
            Um Ihr Widerrufsrecht auszuüben, müssen Sie uns mittels einer eindeutigen Erklärung
            (z. B. ein mit der Post versandter Brief oder eine E-Mail) über Ihren Entschluss,
            diesen Vertrag zu widerrufen, informieren:
          </p>
          <div className="mt-3 p-4 bg-muted rounded-xl text-sm">
            <p>
              [Vorname Nachname / Firmenname]<br />
              [Straße und Hausnummer]<br />
              [PLZ und Ort], Deutschland<br />
              E-Mail:{' '}
              <a href="mailto:widerruf@hilfenebenan.de" className="text-primary underline">
                [widerruf@hilfenebenan.de]
              </a>
            </p>
          </div>
          <p className="mt-3">
            Sie können dafür das beigefügte Muster-Widerrufsformular verwenden, das jedoch
            nicht vorgeschrieben ist.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            Rechtzeitigkeit des Widerrufs
          </h2>
          <p>
            Zur Wahrung der Widerrufsfrist reicht es aus, dass Sie die Mitteilung über die
            Ausübung des Widerrufsrechts vor Ablauf der Widerrufsfrist absenden.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Folgen des Widerrufs</h2>
          <p>
            Wenn Sie diesen Vertrag widerrufen, haben wir Ihnen alle Zahlungen, die wir von
            Ihnen erhalten haben, unverzüglich und spätestens binnen vierzehn Tagen ab dem Tag
            zurückzuzahlen, an dem die Mitteilung über Ihren Widerruf dieses Vertrags bei uns
            eingegangen ist.
          </p>
          <p className="mt-2">
            Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel, das Sie bei der
            ursprünglichen Transaktion eingesetzt haben, sofern nicht ausdrücklich etwas anderes
            vereinbart wurde; in keinem Fall werden Ihnen wegen dieser Rückzahlung Entgelte berechnet.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            Erlöschen des Widerrufsrechts bei digitalen Inhalten
          </h2>
          <div className="p-4 border border-amber-200 bg-amber-50 rounded-xl">
            <p className="text-amber-800">
              Das Widerrufsrecht erlischt vorzeitig, wenn wir mit der Ausführung der Dienstleistung
              erst begonnen haben, nachdem Sie:
            </p>
            <ul className="list-disc pl-5 space-y-1 mt-2 text-amber-700">
              <li>
                ausdrücklich zugestimmt haben, dass wir vor Ablauf der Widerrufsfrist mit der
                Ausführung beginnen,
              </li>
              <li>
                und Ihre Kenntnis davon bestätigt haben, dass Sie Ihr Widerrufsrecht mit Beginn
                der Ausführung des Vertrags verlieren.
              </li>
            </ul>
          </div>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-3">
            Muster-Widerrufsformular
          </h2>
          <p className="mb-3 text-xs">
            (Wenn Sie den Vertrag widerrufen wollen, füllen Sie bitte dieses Formular aus
            und senden Sie es zurück. Es ist jedoch nicht zwingend erforderlich.)
          </p>

          <div className="border-2 border-dashed border-border rounded-xl p-5">
            <p className="font-semibold text-foreground mb-4 text-sm">Muster-Widerrufsformular</p>
            <div className="font-mono text-xs space-y-3 text-foreground leading-relaxed">
              <p>
                An: [Name / Firmenname], [Adresse], E-Mail: [widerruf@hilfenebenan.de]
              </p>
              <p>
                Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag
                über den Kauf der folgenden Waren (*) / die Erbringung der folgenden
                Dienstleistung (*):
              </p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p>Bestellt am (*) / erhalten am (*):</p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p>Name des/der Verbraucher(s):</p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p>Anschrift des/der Verbraucher(s):</p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p>Unterschrift des/der Verbraucher(s) (nur bei Mitteilung auf Papier):</p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p>Datum:</p>
              <p className="border-b border-border pb-1">______________________________________________</p>
              <p className="text-muted-foreground mt-2">(*) Unzutreffendes bitte streichen.</p>
            </div>
          </div>
        </section>

        <div className="text-xs pt-4 border-t border-border space-y-1">
          <p className="text-amber-700 font-medium">
            Platzhalter in eckigen Klammern [ ] vor der Veröffentlichung ersetzen.
            Diese Belehrung ersetzt keine anwaltliche Überprüfung.
          </p>
          <p>
            <Link to="/agb" className="text-primary underline">AGB</Link>
            {' · '}
            <Link to="/impressum" className="text-primary underline">Impressum</Link>
            {' · '}
            <Link to="/datenschutz" className="text-primary underline">Datenschutzerklärung</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

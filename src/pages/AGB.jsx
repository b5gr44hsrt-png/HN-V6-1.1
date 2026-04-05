import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function AGB() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-2">Allgemeine Geschäftsbedingungen (AGB)</h1>
      <p className="text-xs text-muted-foreground mb-8">
        Stand: {new Date().toLocaleDateString('de-DE')}
      </p>

      <div className="prose prose-sm text-muted-foreground space-y-6">

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 1 Geltungsbereich und Anbieter</h2>
          <p>
            Diese Allgemeinen Geschäftsbedingungen (AGB) gelten für die Nutzung der Plattform
            <strong className="text-foreground"> HilfeNebenan</strong>, betrieben von:
          </p>
          <p className="mt-2">
            [Vorname Nachname / Firmenname]<br />
            [Straße und Hausnummer]<br />
            [PLZ und Ort], Deutschland<br />
            E-Mail: [kontakt@hilfenebenan.de]
          </p>
          <p className="mt-2">
            Diese AGB gelten für alle Nutzer der Plattform (Auftraggeber und Helfer) sowie
            für alle über die Plattform abgewickelten Dienstleistungen. Entgegenstehende oder
            von diesen AGB abweichende Bedingungen des Nutzers werden nicht anerkannt.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 2 Leistungsbeschreibung</h2>
          <p>
            HilfeNebenan ist eine <strong className="text-foreground">reine Vermittlungsplattform</strong> zwischen
            Auftraggebern und Helfern im Bereich der Nachbarschaftshilfe.
          </p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>
              Der Betreiber von HilfeNebenan wird <strong className="text-foreground">nicht Vertragspartei</strong>{' '}
              der zwischen Nutzern abgeschlossenen Vereinbarungen.
            </li>
            <li>
              Verträge über Dienstleistungen kommen ausschließlich zwischen dem Auftraggeber
              und dem Helfer zustande.
            </li>
            <li>
              HilfeNebenan übernimmt keine Haftung für die Durchführung, Qualität oder
              das Ergebnis der vermittelten Leistungen.
            </li>
            <li>
              Die Plattform ermöglicht das Erstellen von Auftragsangeboten, die Kommunikation
              zwischen Nutzern sowie ein Bewertungssystem.
            </li>
          </ul>
          <p className="mt-2 text-xs bg-muted px-3 py-2 rounded-lg">
            <strong className="text-foreground">Hinweis (Demo-Version):</strong> Die aktuelle Version der Plattform
            ist ein technischer Prototyp. Alle Daten werden lokal im Browser gespeichert.
            Echte Zahlungsverarbeitung ist noch nicht aktiv.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 3 Registrierung und Nutzerkonto</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Mindestalter:</strong> Die Nutzung der Plattform ist ab
              18 Jahren erlaubt. Personen zwischen 16 und 18 Jahren benötigen die Einwilligung
              eines Erziehungsberechtigten.
            </li>
            <li>
              <strong className="text-foreground">Wahrheitsgemäße Angaben:</strong> Nutzer sind verpflichtet,
              bei der Registrierung wahrheitsgemäße und vollständige Angaben zu machen.
            </li>
            <li>
              <strong className="text-foreground">Kontosicherheit:</strong> Der Nutzer ist für die
              Sicherheit seines Passworts und seines Kontos verantwortlich. Bei Verdacht auf
              unberechtigten Zugriff ist der Betreiber unverzüglich zu informieren.
            </li>
            <li>
              <strong className="text-foreground">Ein Konto pro Person:</strong> Jeder Nutzer darf
              nur ein Konto betreiben. Mehrfachkonten sind untersagt.
            </li>
            <li>
              <strong className="text-foreground">Kontoübertragung:</strong> Die Übertragung des Kontos
              an Dritte ist nicht gestattet.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 4 Verbotene Nutzung</h2>
          <p>Folgende Aktivitäten sind auf der Plattform untersagt:</p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>Veröffentlichung illegaler, diskriminierender oder beleidigender Inhalte</li>
            <li>Erstellung von Fake-Profilen oder Fake-Bewertungen</li>
            <li>Gewerbliche Werbezwecke ohne ausdrückliche Genehmigung des Betreibers</li>
            <li>Automatisierter Zugriff auf die Plattform (Scraping, Bots, Crawler)</li>
            <li>Weitergabe von Zugangsdaten an Dritte</li>
            <li>Verbreitung von Malware, Phishing-Links oder schädlichen Inhalten</li>
            <li>Belästigung, Bedrohung oder Stalking anderer Nutzer</li>
          </ul>
          <p className="mt-2">
            Verstöße gegen diese Bestimmungen berechtigen den Betreiber zur sofortigen Sperrung
            oder Löschung des betreffenden Kontos ohne vorherige Ankündigung.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 5 Entgelte und Gebühren</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Basisnutzung:</strong> Das Erstellen von Aufträgen,
              das Annehmen von Aufträgen und das Bewertungssystem sind dauerhaft kostenlos.
            </li>
            <li>
              <strong className="text-foreground">Kostenpflichtige Features:</strong> Boost-Sichtbarkeit,
              Pro-Mitgliedschaft und Premium-Mitgliedschaft sind gegen Entgelt buchbar.
              Die aktuellen Preise sind auf der{' '}
              <Link to="/preise" className="text-primary underline">Preisseite</Link> einsehbar.
            </li>
            <li>
              <strong className="text-foreground">Zahlungsabwicklung:</strong> Zahlungen werden über
              externe Drittanbieter (z. B. Stripe, PayPal) abgewickelt, die eigene
              Nutzungsbedingungen haben.
            </li>
            <li>
              <strong className="text-foreground">Widerruf:</strong> Bei kostenpflichtigen digitalen
              Leistungen gilt das gesetzliche Widerrufsrecht gemäß{' '}
              <Link to="/widerruf" className="text-primary underline">Widerrufsbelehrung</Link>.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 6 Haftungsausschluss</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Haftung des Betreibers:</strong> Der Betreiber haftet
              nur bei Vorsatz und grober Fahrlässigkeit. Bei leichter Fahrlässigkeit haftet
              der Betreiber nur bei Verletzung wesentlicher Vertragspflichten.
            </li>
            <li>
              <strong className="text-foreground">Nutzergenerierte Inhalte:</strong> Für Inhalte,
              die Nutzer auf der Plattform einstellen (Aufträge, Nachrichten, Bewertungen),
              haftet der jeweilige Nutzer.
            </li>
            <li>
              <strong className="text-foreground">Technische Verfügbarkeit:</strong> Der Betreiber
              übernimmt keine Garantie für die ununterbrochene Verfügbarkeit der Plattform.
            </li>
            <li>
              <strong className="text-foreground">Datenverlust:</strong> Da alle Daten lokal im
              Browser gespeichert werden, haftet der Betreiber nicht für Datenverlust durch
              Browser-Cache-Löschung oder Gerätewechsel.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 7 Widerrufsrecht</h2>
          <p>
            Bei kostenpflichtigen Dienstleistungen gilt das gesetzliche Widerrufsrecht
            für Verbraucher. Die vollständige Widerrufsbelehrung und das Muster-Widerrufsformular
            finden Sie unter:{' '}
            <Link to="/widerruf" className="text-primary underline">Widerrufsbelehrung</Link>
          </p>
          <p className="mt-2">
            Das Widerrufsrecht erlischt vorzeitig bei digitalen Inhalten, wenn mit der
            Ausführung begonnen wurde und der Nutzer ausdrücklich zugestimmt hat.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 8 Anwendbares Recht und Gerichtsstand
          </h2>
          <p>
            Es gilt deutsches Recht unter Ausschluss des UN-Kaufrechts (CISG).
          </p>
          <p className="mt-2">
            Gerichtsstand für alle Streitigkeiten aus oder im Zusammenhang mit der Nutzung der
            Plattform ist – soweit gesetzlich zulässig – [Ort des Betreibersitzes].
          </p>
          <p className="mt-2">
            Für Verbraucher gilt diese Gerichtsstandsvereinbarung nur, soweit gesetzliche
            Verbraucherschutzvorschriften dem nicht entgegenstehen.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 9 Änderungen der AGB</h2>
          <p>
            Der Betreiber behält sich vor, diese AGB mit einer Ankündigungsfrist von
            mindestens <strong className="text-foreground">30 Tagen</strong> zu ändern.
          </p>
          <ul className="list-disc pl-5 space-y-1 mt-2">
            <li>
              Änderungen werden den Nutzern per E-Mail oder über eine Plattform-Benachrichtigung
              mitgeteilt.
            </li>
            <li>
              Die Weiternutzung der Plattform nach Ablauf der Ankündigungsfrist gilt
              als Zustimmung zu den geänderten AGB.
            </li>
            <li>
              Nutzer, die den geänderten AGB nicht zustimmen, können ihr Konto jederzeit
              in den{' '}
              <Link to="/einstellungen" className="text-primary underline">Einstellungen</Link>{' '}
              löschen.
            </li>
          </ul>
        </section>

        <div className="text-xs pt-4 border-t border-border space-y-1">
          <p className="text-amber-700 font-medium">
            Platzhalter in eckigen Klammern [ ] vor der Veröffentlichung ersetzen.
            Diese AGB ersetzen keine anwaltliche Beratung.
          </p>
          <p>
            <Link to="/impressum" className="text-primary underline">Impressum</Link>
            {' · '}
            <Link to="/datenschutz" className="text-primary underline">Datenschutzerklärung</Link>
            {' · '}
            <Link to="/widerruf" className="text-primary underline">Widerrufsbelehrung</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

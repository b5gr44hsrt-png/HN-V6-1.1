import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function Datenschutz() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-2">Datenschutzerklärung</h1>
      <p className="text-xs text-muted-foreground mb-8">
        Stand: {new Date().toLocaleDateString('de-DE')}
      </p>

      <div className="prose prose-sm text-muted-foreground space-y-6">

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 1 Verantwortlicher (Art. 4 Nr. 7 DSGVO)
          </h2>
          <p>
            Verantwortlicher im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:<br />
            [Vorname Nachname / Firmenname]<br />
            [Straße und Hausnummer]<br />
            [PLZ und Ort], Deutschland<br />
            E-Mail:{' '}
            <a href="mailto:datenschutz@hilfenebenan.de" className="text-primary underline">
              [datenschutz@hilfenebenan.de]
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 2 Welche Daten wir verarbeiten
          </h2>

          <h3 className="text-sm font-semibold text-foreground mt-3 mb-1">
            2.1 Pflichtdaten bei Registrierung
          </h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>Vollständiger Name</li>
            <li>E-Mail-Adresse</li>
            <li>
              Passwort (wird mit SHA-256 + individuellem zufälligen Salt gehasht;
              der Klartext wird niemals gespeichert oder übertragen)
            </li>
            <li>Datum der Einwilligung in AGB und Datenschutzerklärung</li>
          </ul>

          <h3 className="text-sm font-semibold text-foreground mt-3 mb-1">
            2.2 Freiwillige Profildaten
          </h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>Kurzbiografie</li>
            <li>Fähigkeiten und Kenntnisse</li>
            <li>Standortbezirk (Freitext)</li>
            <li>GPS-Koordinaten (nur mit expliziter Browsererlaubnis)</li>
            <li>Telefonnummer</li>
            <li>Profilbild (als Base64-Daten lokal gespeichert)</li>
          </ul>

          <h3 className="text-sm font-semibold text-foreground mt-3 mb-1">
            2.3 Auftrags- und Transaktionsdaten
          </h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>Auftragstitel, Beschreibung und Kategorie</li>
            <li>Ort, Preisinformation und Zeitraum</li>
            <li>Bilder zum Auftrag (Base64, lokal)</li>
            <li>Auftragsstatus und Verlauf</li>
          </ul>

          <h3 className="text-sm font-semibold text-foreground mt-3 mb-1">
            2.4 Kommunikationsdaten
          </h3>
          <ul className="list-disc pl-5 space-y-1">
            <li>Chat-Nachrichten zwischen Nutzern</li>
            <li>Bewertungen und Kommentare nach Auftragsabschluss</li>
          </ul>

          <h3 className="text-sm font-semibold text-foreground mt-3 mb-1">
            2.5 Technische Daten
          </h3>
          <p>
            Alle Daten werden ausschließlich lokal im Browser des Nutzers (localStorage)
            gespeichert. Es findet <strong className="text-foreground">keine Übertragung an externe Server</strong> statt
            (mit Ausnahme der Kartendienste, siehe § 6). Es gibt kein Cloud-Backend
            und keine externe Datenbank.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 3 Rechtsgrundlagen der Verarbeitung (Art. 6 DSGVO)
          </h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Art. 6 Abs. 1 lit. a DSGVO (Einwilligung):</strong>{' '}
              Standort-GPS-Daten, optionale Profildaten (Foto, Telefonnummer)
            </li>
            <li>
              <strong className="text-foreground">Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung):</strong>{' '}
              Registrierung, Auftragsabwicklung, Chat-Kommunikation
            </li>
            <li>
              <strong className="text-foreground">Art. 6 Abs. 1 lit. c DSGVO (Rechtliche Verpflichtung):</strong>{' '}
              Impressumspflicht, gesetzliche Aufbewahrungspflichten
            </li>
            <li>
              <strong className="text-foreground">Art. 6 Abs. 1 lit. f DSGVO (Berechtigte Interessen):</strong>{' '}
              Sicherheit der Plattform, Missbrauchsprävention, Session-Management
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 4 Speicherdauer</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Kontodaten: Bis zur Löschung durch den Nutzer (via Einstellungen)</li>
            <li>Session-Token: 24 Stunden oder bis zur manuellen Abmeldung</li>
            <li>Aufträge, Nachrichten, Bewertungen: Bis zur manuellen Löschung</li>
            <li>Einwilligungsstatus (Cookies): Dauerhaft im Browser gespeichert</li>
            <li>
              Alle Daten werden automatisch gelöscht, wenn der Nutzer den Browser-Cache /
              localStorage löscht oder das Konto in den Einstellungen entfernt.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 5 Empfänger und Weitergabe von Daten
          </h2>
          <p>
            Es findet <strong className="text-foreground">keine Weitergabe personenbezogener Daten an Dritte</strong> statt.
            Es gibt kein Server-Backend und keine externe Datenbank.
          </p>
          <p className="mt-2">
            <strong className="text-foreground">Hinweis:</strong> Wenn Nutzer personenbezogene Daten (z. B. Adresse,
            Telefonnummer) in Auftrags­beschreibungen oder Chat­nachrichten an andere Nutzer
            weitergeben, liegt dies in ihrer eigenen Verantwortung. Die Plattform empfiehlt,
            sensible Daten erst nach gegenseitiger Vertrauensbildung zu teilen.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 6 Drittanbieter: Kartendienste (OpenStreetMap)
          </h2>
          <p>
            Wenn die <strong className="text-foreground">Kartenansicht</strong> genutzt wird, werden Kartenkacheln
            vom Server der OpenStreetMap Foundation geladen. Dabei wird die IP-Adresse des
            Nutzers technisch bedingt an deren Server übermittelt:
          </p>
          <ul className="list-disc pl-5 space-y-2 mt-2">
            <li>
              <strong className="text-foreground">Leaflet / OpenStreetMap:</strong>{' '}
              Kacheln von <code className="text-xs bg-muted px-1 rounded">tile.openstreetmap.org</code>.{' '}
              <a
                href="https://wiki.osmfoundation.org/wiki/Privacy_Policy"
                target="_blank"
                rel="noreferrer noopener"
                className="text-primary underline"
              >
                Datenschutzhinweise der OSMF
              </a>
            </li>
            <li>
              <strong className="text-foreground">Nominatim (Geocoding):</strong>{' '}
              Anfragen an <code className="text-xs bg-muted px-1 rounded">nominatim.openstreetmap.org</code>{' '}
              bei der Adresssuche.
            </li>
          </ul>
          <p className="mt-2">
            Die Rechtsgrundlage für diese Übermittlung ist Art. 6 Abs. 1 lit. b DSGVO
            (Vertragserfüllung – Bereitstellung der Kartenfunktion).
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 7 Ihre Rechte (Art. 15–21 DSGVO)
          </h2>
          <p>Sie haben folgende Rechte bezüglich Ihrer personenbezogenen Daten:</p>
          <ul className="list-disc pl-5 space-y-2 mt-2">
            <li>
              <strong className="text-foreground">Art. 15 – Auskunftsrecht:</strong>{' '}
              Nutzen Sie die Funktion „Meine Daten exportieren" in{' '}
              <Link to="/einstellungen" className="text-primary underline">Einstellungen</Link>.
            </li>
            <li>
              <strong className="text-foreground">Art. 16 – Berichtigungsrecht:</strong>{' '}
              Profildaten können jederzeit unter „Profil bearbeiten" geändert werden.
            </li>
            <li>
              <strong className="text-foreground">Art. 17 – Recht auf Löschung:</strong>{' '}
              Konto und alle Daten können in{' '}
              <Link to="/einstellungen" className="text-primary underline">Einstellungen → Konto löschen</Link>{' '}
              unwiderruflich gelöscht werden.
            </li>
            <li>
              <strong className="text-foreground">Art. 18 – Einschränkung der Verarbeitung:</strong>{' '}
              Auf Anfrage per E-Mail umsetzbar.
            </li>
            <li>
              <strong className="text-foreground">Art. 20 – Datenübertragbarkeit:</strong>{' '}
              JSON-Export in{' '}
              <Link to="/einstellungen" className="text-primary underline">Einstellungen → Daten exportieren</Link>.
            </li>
            <li>
              <strong className="text-foreground">Art. 21 – Widerspruchsrecht:</strong>{' '}
              Widerspruch gegen die Verarbeitung jederzeit per E-Mail möglich.
            </li>
          </ul>
          <p className="mt-3">
            Für Datenschutzanfragen:{' '}
            <a href="mailto:datenschutz@hilfenebenan.de" className="text-primary underline">
              [datenschutz@hilfenebenan.de]
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            § 8 Beschwerderecht bei einer Aufsichtsbehörde
          </h2>
          <p>
            Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde über die Verarbeitung
            Ihrer personenbezogenen Daten zu beschweren (Art. 77 DSGVO). Die zuständige Behörde
            richtet sich nach Ihrem Wohnsitz oder dem Sitz des Verantwortlichen.
          </p>
          <p className="mt-2">
            Eine Liste der deutschen Datenschutzbehörden finden Sie unter:{' '}
            <a
              href="https://www.bfdi.bund.de/DE/Infothek/Anschriften_Links/anschriften_links-node.html"
              target="_blank"
              rel="noreferrer noopener"
              className="text-primary underline"
            >
              bfdi.bund.de
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">§ 9 Datensicherheit</h2>
          <p>
            Passwörter werden mit dem kryptografischen Hash-Algorithmus{' '}
            <strong className="text-foreground">SHA-256 und einem individuellen zufälligen Salt</strong> (16 Byte,
            generiert via Web Crypto API) gespeichert. Klartextpasswörter werden weder gespeichert
            noch an Server übertragen.
          </p>
          <p className="mt-2">
            Da alle Daten ausschließlich im lokalen Browser-Speicher (localStorage) verbleiben,
            liegt der physische Schutz der Daten primär in der Verantwortung des Nutzers
            (Geräteschutz, Browsersicherheit).
          </p>
        </section>

        <div className="text-xs pt-4 border-t border-border space-y-1">
          <p className="text-amber-700 font-medium">
            Platzhalter in eckigen Klammern [ ] vor der Veröffentlichung ersetzen.
            Diese Erklärung ersetzt keine anwaltliche Beratung.
          </p>
          <p>
            <Link to="/impressum" className="text-primary underline">Impressum</Link>
            {' · '}
            <Link to="/cookies" className="text-primary underline">Cookie-Richtlinie</Link>
            {' · '}
            <Link to="/einstellungen" className="text-primary underline">Einstellungen</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft, ShieldCheck, Database, MapPin, Settings } from 'lucide-react';

const storageEntries = [
  { key: 'hn_session', inhalt: 'Session-Token mit User-ID und Login-Zeitstempel', zweck: 'Authentifizierung / Sitzungsverwaltung', dauer: '24 Stunden oder bis zur Abmeldung' },
  { key: 'hn_users', inhalt: 'Benutzerliste (E-Mail, gehashtes Passwort, Profildaten)', zweck: 'Persistenz von Benutzerkonten', dauer: 'Bis zur Kontolöschung' },
  { key: 'hn_tasks', inhalt: 'Erstellte Aufträge', zweck: 'Anzeige und Verwaltung von Aufträgen', dauer: 'Bis zur manuellen Löschung' },
  { key: 'hn_reviews', inhalt: 'Abgegebene Bewertungen', zweck: 'Bewertungssystem', dauer: 'Bis zur manuellen Löschung' },
  { key: 'hn_messages', inhalt: 'Chat-Nachrichten zwischen Nutzern', zweck: 'In-App-Kommunikation', dauer: 'Bis zur manuellen Löschung' },
  { key: 'hn_cookie_consent', inhalt: 'Einwilligungsstatus (accepted / declined)', zweck: 'Speicherung der Cookie-Einwilligung', dauer: 'Dauerhaft (bis zur manuellen Zurücksetzung)' },
  { key: 'hn_notif_newtasks', inhalt: 'Benachrichtigungs-Einstellung (0 oder 1)', zweck: 'Nutzereinstellung: Neue Aufträge', dauer: 'Dauerhaft' },
  { key: 'hn_notif_messages', inhalt: 'Benachrichtigungs-Einstellung (0 oder 1)', zweck: 'Nutzereinstellung: Chat-Nachrichten', dauer: 'Dauerhaft' },
  { key: 'hn_notif_updates', inhalt: 'Benachrichtigungs-Einstellung (0 oder 1)', zweck: 'Nutzereinstellung: Statusänderungen', dauer: 'Dauerhaft' },
  { key: 'hn_hide_helped', inhalt: 'Sichtbarkeits-Einstellung (0 oder 1)', zweck: 'Privatsphäre: „Geholfen"-Zahl verbergen', dauer: 'Dauerhaft' },
  { key: 'hn_hide_phone', inhalt: 'Sichtbarkeits-Einstellung (0 oder 1)', zweck: 'Privatsphäre: Telefonnummer verbergen', dauer: 'Dauerhaft' },
  { key: 'hn_onboarded', inhalt: 'Onboarding-Status', zweck: 'Einmaliges Onboarding beim ersten Besuch', dauer: 'Dauerhaft' },
];

export default function Cookies() {
  const navigate = useNavigate();

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>

      <h1 className="text-2xl font-bold mb-2">Cookie-Richtlinie</h1>
      <p className="text-sm text-muted-foreground mb-8">Stand: {new Date().toLocaleDateString('de-DE')}</p>

      <div className="space-y-8 text-sm text-muted-foreground">

        {/* 1. Was sind Cookies / localStorage */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Database className="w-5 h-5 text-primary shrink-0" />
            <h2 className="text-base font-semibold text-foreground">1. Was sind Cookies und localStorage?</h2>
          </div>
          <p className="mb-3">
            Klassische „Cookies" sind kleine Textdateien, die von einer Website im Browser gespeichert werden und
            bei jedem Seitenaufruf an den Server übertragen werden können. HilfeNebenan nutzt jedoch
            <strong className="text-foreground"> keine klassischen HTTP-Cookies</strong>.
          </p>
          <p>
            Stattdessen verwenden wir den <strong className="text-foreground">localStorage</strong> Ihres Browsers –
            einen lokalen Datenspeicher, der ausschließlich auf Ihrem Gerät verbleibt und niemals automatisch
            an einen Server übertragen wird. Alle Ihre Daten bleiben lokal in Ihrem Browser gespeichert.
          </p>
        </section>

        {/* 2. Technisch notwendige Speicherung */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0" />
            <h2 className="text-base font-semibold text-foreground">2. Technisch notwendige Speicherung</h2>
          </div>
          <p className="mb-4">
            Alle verwendeten localStorage-Einträge sind technisch notwendig für den Betrieb der Plattform.
            Es werden <strong className="text-foreground">keine Tracking-, Analyse- oder Werbe-Daten</strong> gespeichert.
          </p>

          {/* Tabelle für Desktop */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-muted/60">
                  <th className="text-left px-4 py-3 font-semibold text-foreground">Schlüssel</th>
                  <th className="text-left px-4 py-3 font-semibold text-foreground">Inhalt</th>
                  <th className="text-left px-4 py-3 font-semibold text-foreground">Zweck</th>
                  <th className="text-left px-4 py-3 font-semibold text-foreground">Aufbewahrung</th>
                </tr>
              </thead>
              <tbody>
                {storageEntries.map((entry, i) => (
                  <tr key={entry.key} className={i % 2 === 0 ? 'bg-background' : 'bg-muted/20'}>
                    <td className="px-4 py-3 font-mono text-foreground whitespace-nowrap">{entry.key}</td>
                    <td className="px-4 py-3">{entry.inhalt}</td>
                    <td className="px-4 py-3">{entry.zweck}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{entry.dauer}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Karten für Mobile */}
          <div className="md:hidden space-y-3">
            {storageEntries.map(entry => (
              <div key={entry.key} className="rounded-xl border border-border p-4">
                <p className="font-mono text-xs font-semibold text-foreground mb-2">{entry.key}</p>
                <dl className="space-y-1 text-xs">
                  <div><dt className="inline font-medium text-foreground">Inhalt: </dt><dd className="inline">{entry.inhalt}</dd></div>
                  <div><dt className="inline font-medium text-foreground">Zweck: </dt><dd className="inline">{entry.zweck}</dd></div>
                  <div><dt className="inline font-medium text-foreground">Aufbewahrung: </dt><dd className="inline">{entry.dauer}</dd></div>
                </dl>
              </div>
            ))}
          </div>
        </section>

        {/* 3. Keine Tracking-Cookies */}
        <section>
          <h2 className="text-base font-semibold text-foreground mb-3">3. Keine Tracking-Cookies</h2>
          <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
            <p className="text-green-800 font-medium mb-1">HilfeNebenan verwendet keine:</p>
            <ul className="list-disc pl-5 space-y-1 text-green-700">
              <li>Analytics-Cookies (z. B. Google Analytics)</li>
              <li>Werbe- oder Retargeting-Cookies</li>
              <li>Social-Media-Tracking (z. B. Facebook Pixel)</li>
              <li>Drittanbieter-Tracking-Skripte</li>
              <li>Klassische HTTP-Session-Cookies</li>
            </ul>
          </div>
        </section>

        {/* 4. Drittanbieter: Kartendienste */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-5 h-5 text-primary shrink-0" />
            <h2 className="text-base font-semibold text-foreground">4. Drittanbieter: Kartendienste</h2>
          </div>
          <p className="mb-3">
            Wenn Sie die <strong className="text-foreground">Kartenansicht</strong> in der App nutzen, werden Kartenkacheln
            vom Server der <strong className="text-foreground">OpenStreetMap Foundation</strong> geladen.
            Dabei wird Ihre IP-Adresse technisch bedingt an deren Server übermittelt.
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">OpenStreetMap (Leaflet):</strong>{' '}
              Kartenkacheln von <code className="text-xs bg-muted px-1 py-0.5 rounded">tile.openstreetmap.org</code>.{' '}
              <a href="https://wiki.osmfoundation.org/wiki/Privacy_Policy" target="_blank" rel="noreferrer noopener"
                className="text-primary underline">Datenschutzhinweise der OSMF</a>
            </li>
            <li>
              <strong className="text-foreground">Nominatim (Geocoding):</strong>{' '}
              Bei der Adresssuche werden Anfragen an <code className="text-xs bg-muted px-1 py-0.5 rounded">nominatim.openstreetmap.org</code> gesendet.{' '}
              Gleiche Datenschutzhinweise der OSMF gelten.
            </li>
          </ul>
          <p className="mt-3">
            Diese Übermittlungen erfolgen nur bei aktiver Nutzung der Kartenfunktion und sind technisch
            für die Darstellung der Karte notwendig.
          </p>
        </section>

        {/* 5. Einwilligung verwalten */}
        <section>
          <div className="flex items-center gap-2 mb-3">
            <Settings className="w-5 h-5 text-primary shrink-0" />
            <h2 className="text-base font-semibold text-foreground">5. Einwilligung verwalten und widerrufen</h2>
          </div>
          <p className="mb-3">
            Da wir ausschließlich technisch notwendige Speicherung verwenden, ist eine Einwilligung
            rechtlich nicht zwingend erforderlich. Dennoch geben wir Ihnen die Möglichkeit,
            Ihre Einwilligung zu verwalten:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong className="text-foreground">Einwilligung zurücksetzen:</strong>{' '}
              Gehen Sie zu{' '}
              <Link to="/einstellungen" className="text-primary underline">Einstellungen → Cookie-Einwilligung</Link>{' '}
              und klicken Sie auf „Einwilligung zurücksetzen". Der Cookie-Banner erscheint beim nächsten Besuch erneut.
            </li>
            <li>
              <strong className="text-foreground">Browser-Einstellungen:</strong>{' '}
              Sie können den localStorage Ihres Browsers jederzeit über die Browser-Einstellungen löschen
              (Entwicklertools → Application → Local Storage → Alles löschen).
              Beachten Sie, dass dadurch Ihre Anmeldung und alle lokal gespeicherten Daten gelöscht werden.
            </li>
          </ul>
        </section>

        {/* Links */}
        <div className="pt-4 border-t border-border flex flex-wrap gap-4 text-xs">
          <Link to="/datenschutz" className="text-primary underline">Datenschutzerklärung</Link>
          <Link to="/impressum" className="text-primary underline">Impressum</Link>
          <Link to="/einstellungen" className="text-primary underline">Einstellungen</Link>
        </div>

        <p className="text-xs border-t border-border pt-4">
          Bei Fragen zur Cookie-Richtlinie wenden Sie sich an:{' '}
          <a href="mailto:datenschutz@hilfenebenan.de" className="text-primary underline">
            datenschutz@hilfenebenan.de
          </a>
        </p>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function Datenschutz() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-6">Datenschutzerklärung</h1>
      <div className="prose prose-sm text-muted-foreground space-y-5">
        <section>
          <h2 className="text-base font-semibold text-foreground">1. Verantwortlicher</h2>
          <p>
            Verantwortlich im Sinne der DSGVO ist:<br />
            [Dein Name], [Adresse], [E-Mail]
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">2. Welche Daten wir speichern</h2>
          <p>HilfeNebenan speichert folgende Daten lokal in deinem Browser (localStorage):</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Name und E-Mail-Adresse (bei Registrierung)</li>
            <li>Passwort (verschlüsselt gespeichert)</li>
            <li>Standortdaten (GPS-Koordinaten, nur wenn du zustimmst)</li>
            <li>Stadtteilangabe (öffentlich sichtbar)</li>
            <li>Telefonnummer (optional, nur für Auftragspartner sichtbar)</li>
            <li>Aufträge, Nachrichten und Bewertungen</li>
            <li>Profilbild (als Base64 lokal gespeichert)</li>
          </ul>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">3. Zweck der Datenverarbeitung</h2>
          <p>
            Die Daten werden ausschließlich zur Erbringung des Plattformdienstes genutzt – also zur Vermittlung
            von Aufträgen zwischen Nutzern in der Nachbarschaft.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">4. Standortdaten</h2>
          <p>
            Die GPS-Standortabfrage erfolgt nur nach ausdrücklicher Zustimmung über den Browser. Die Koordinaten
            werden lokal gespeichert und zur Berechnung der Entfernung zu Aufträgen verwendet.
            Es findet keine Übermittlung an externe Server statt (in der aktuellen Demo-Version).
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">5. Telefonnummer</h2>
          <p>
            Die Telefonnummer ist freiwillig. Sie wird im Auftrag gespeichert und ist
            <strong> ausschließlich nach Annahme eines Auftrags</strong> für den jeweiligen Helfer bzw.
            Auftraggeber sichtbar. Öffentlich wird sie nicht angezeigt.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">6. Zahlungsabwicklung</h2>
          <p>
            Zahlungen (Boost, Pro, Premium) werden über externe Zahlungsdienstleister (z.B. Stripe oder PayPal)
            abgewickelt. Dabei gelten die jeweiligen Datenschutzbestimmungen dieser Anbieter.
            Wir speichern keine Zahlungsdaten auf unseren Servern.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">7. Deine Rechte (DSGVO Art. 15–21)</h2>
          <ul className="list-disc pl-4 space-y-1">
            <li>Auskunft über gespeicherte Daten</li>
            <li>Berichtigung unrichtiger Daten</li>
            <li>Löschung deiner Daten</li>
            <li>Widerspruch gegen die Verarbeitung</li>
          </ul>
          <p>Kontakt für Datenschutzanfragen: [deine@email.de]</p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">8. Datenlöschung</h2>
          <p>
            Du kannst alle lokal gespeicherten Daten jederzeit über die Browsereinstellungen löschen
            (Websitedaten löschen). Bei einer zukünftigen Server-Version wird eine Funktion zum
            Account-Löschen direkt in der App bereitgestellt.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">9. Minderjährige</h2>
          <p>
            HilfeNebenan richtet sich nicht an Kinder unter 16 Jahren. Minderjährige dürfen die
            Plattform nur mit Zustimmung eines Erziehungsberechtigten nutzen.
          </p>
        </section>
        <p className="text-xs pt-4 border-t border-border">
          ⚠️ Bitte ersetze alle Platzhalter in eckigen Klammern. Diese Datenschutzerklärung ist ein Entwurf
          und sollte vor Veröffentlichung von einem Rechtsanwalt geprüft werden.
          Stand: {new Date().toLocaleDateString('de-DE')}
        </p>
      </div>
    </div>
  );
}

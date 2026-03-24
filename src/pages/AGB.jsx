import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function AGB() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-6">Allgemeine Geschäftsbedingungen (AGB)</h1>
      <div className="prose prose-sm text-muted-foreground space-y-5">

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 1 Geltungsbereich</h2>
          <p>
            Diese AGB gelten für die Nutzung der Plattform HilfeNebenan, betrieben von [Dein Name],
            [Adresse] (nachfolgend „Betreiber"). Mit der Registrierung akzeptierst du diese AGB.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 2 Leistungsbeschreibung</h2>
          <p>
            HilfeNebenan ist eine Vermittlungsplattform, die Privatpersonen (Auftraggeber) und helfende
            Nachbarn (Helfer) zusammenbringt. Der Betreiber ist selbst nicht Vertragspartei der zwischen
            Nutzern abgeschlossenen Vereinbarungen und erbringt keine der vermittelten Leistungen selbst.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 3 Registrierung und Nutzerkonto</h2>
          <p>
            Die Nutzung erfordert eine Registrierung mit echten Daten. Jede Person darf nur ein Konto
            anlegen. Du bist verantwortlich für die Sicherheit deines Passworts. Minderjährige unter 16
            Jahren benötigen die Einwilligung eines Erziehungsberechtigten.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 4 Aufträge und Vereinbarungen</h2>
          <p>
            Aufträge werden von Auftraggebern eingestellt. Durch die Annahme eines Auftrags kommt ein
            Vertrag direkt zwischen Auftraggeber und Helfer zustande. Der Betreiber haftet nicht für
            die Erfüllung, Qualität oder Vergütung dieser Vereinbarungen.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 5 Bezahlung und Steuer (Nutzer)</h2>
          <p>
            Vergütungen zwischen Nutzern werden direkt vereinbart und abgewickelt (Bar, PayPal etc.).
            Nutzer sind selbst verantwortlich dafür, erhaltene Vergütungen korrekt zu versteuern.
            Gelegentliche Nachbarschaftshilfe ist in Deutschland bis zu einem Jahresbetrag von ca. 600 €
            steuerlich unproblematisch – bei regelmäßiger gewerblicher Tätigkeit gelten andere Regeln.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 6 Kostenpflichtige Features (Boost, Pro, Premium)</h2>
          <p>
            Für kostenpflichtige Features (Auftrag-Boost, Pro- und Premium-Mitgliedschaft) gelten die
            zum Kaufzeitpunkt angezeigten Preise. Abonnements verlängern sich automatisch, sofern sie
            nicht rechtzeitig (mind. 24h vor Ablauf) gekündigt werden.
          </p>
          <p>
            <strong>Widerrufsrecht:</strong> Bei digitalen Inhalten und Abonnements besteht ein 14-tägiges
            Widerrufsrecht gemäß § 355 BGB, sofern die Leistung noch nicht begonnen wurde. Bei sofortigem
            Beginn (z.B. Boost-Aktivierung) erlischt das Widerrufsrecht mit der ausdrücklichen Zustimmung.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 7 Verbotene Nutzung</h2>
          <ul className="list-disc pl-4 space-y-1">
            <li>Veröffentlichung illegaler, diskriminierender oder beleidigender Inhalte</li>
            <li>Nutzung der Plattform für gewerbliche Werbezwecke ohne Genehmigung</li>
            <li>Erstellung von Fake-Profilen oder Fake-Bewertungen</li>
            <li>Weitergabe von Kontaktdaten anderer Nutzer an Dritte</li>
          </ul>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 8 Haftungsbeschränkung</h2>
          <p>
            Der Betreiber haftet nicht für Schäden, die durch die Nutzung der Plattform oder durch
            zwischen Nutzern abgeschlossene Vereinbarungen entstehen, sofern kein grob fahrlässiges
            oder vorsätzliches Handeln des Betreibers vorliegt.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 9 Kündigung</h2>
          <p>
            Nutzer können ihr Konto jederzeit löschen. Der Betreiber kann Konten bei Verstößen gegen
            diese AGB ohne Vorankündigung sperren.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 10 Änderungen der AGB</h2>
          <p>
            Der Betreiber behält sich vor, diese AGB mit einer Ankündigungsfrist von 4 Wochen zu ändern.
            Nutzer werden per E-Mail informiert.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground">§ 11 Anwendbares Recht</h2>
          <p>Es gilt deutsches Recht. Gerichtsstand ist [dein Wohnort/Sitz].</p>
        </section>

        <p className="text-xs pt-4 border-t border-border">
          ⚠️ Bitte ersetze alle Platzhalter in eckigen Klammern. Diese AGB sind ein Entwurf und sollten
          vor Veröffentlichung rechtlich geprüft werden. Stand: {new Date().toLocaleDateString('de-DE')}
        </p>
      </div>
    </div>
  );
}

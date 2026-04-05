import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function Impressum() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-2">Impressum</h1>
      <p className="text-xs text-muted-foreground mb-8">Angaben gemäß § 5 Telemediengesetz (TMG)</p>

      <div className="prose prose-sm text-muted-foreground space-y-6">

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Anbieter</h2>
          <p>
            [Vorname Nachname] / [Firmenname, Rechtsform]<br />
            [Straße und Hausnummer]<br />
            [PLZ und Ort]<br />
            Deutschland
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Vertreten durch</h2>
          <p>[Geschäftsführer / Inhaber: Vorname Nachname]</p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Kontakt</h2>
          <p>
            Telefon: [+49 … – optional]<br />
            E-Mail:{' '}
            <a href="mailto:kontakt@hilfenebenan.de" className="text-primary underline">
              [kontakt@hilfenebenan.de]
            </a>
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            Umsatzsteuer-Identifikationsnummer
          </h2>
          <p>
            [USt-IdNr.: DE… – sofern vorhanden]<br />
            <em>oder:</em> Kleinunternehmer gemäß § 19 UStG –
            keine Umsatzsteuer-Identifikationsnummer vorhanden.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">
            Verantwortlich für den Inhalt nach § 55 Abs. 2 RStV
          </h2>
          <p>
            [Vorname Nachname]<br />
            [Straße und Hausnummer]<br />
            [PLZ und Ort]
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">EU-Streitschlichtung</h2>
          <p>
            Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung (OS) bereit:{' '}
            <a
              href="https://ec.europa.eu/consumers/odr"
              className="text-primary underline"
              target="_blank"
              rel="noreferrer noopener"
            >
              https://ec.europa.eu/consumers/odr
            </a>
          </p>
          <p className="mt-2">
            Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
            Verbraucherschlichtungsstelle teilzunehmen.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Haftung für Inhalte</h2>
          <p>
            Als Diensteanbieter sind wir gemäß § 7 Abs. 1 TMG für eigene Inhalte auf diesen Seiten
            nach den allgemeinen Gesetzen verantwortlich. Nach §§ 8 bis 10 TMG sind wir als
            Diensteanbieter jedoch nicht verpflichtet, übermittelte oder gespeicherte fremde
            Informationen zu überwachen oder nach Umständen zu forschen, die auf eine rechtswidrige
            Tätigkeit hinweisen.
          </p>
          <p className="mt-2">
            Verpflichtungen zur Entfernung oder Sperrung der Nutzung von Informationen nach den
            allgemeinen Gesetzen bleiben hiervon unberührt. Eine diesbezügliche Haftung ist jedoch
            erst ab dem Zeitpunkt der Kenntnis einer konkreten Rechtsverletzung möglich. Bei
            Bekanntwerden von entsprechenden Rechtsverletzungen werden wir diese Inhalte umgehend
            entfernen.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Haftung für Links</h2>
          <p>
            Unser Angebot enthält Links zu externen Websites Dritter, auf deren Inhalte wir keinen
            Einfluss haben. Deshalb können wir für diese fremden Inhalte auch keine Gewähr übernehmen.
            Für die Inhalte der verlinkten Seiten ist stets der jeweilige Anbieter oder Betreiber der
            Seiten verantwortlich. Die verlinkten Seiten wurden zum Zeitpunkt der Verlinkung auf
            mögliche Rechtsverstöße überprüft. Rechtswidrige Inhalte waren zum Zeitpunkt der
            Verlinkung nicht erkennbar.
          </p>
          <p className="mt-2">
            Eine permanente inhaltliche Kontrolle der verlinkten Seiten ist jedoch ohne konkrete
            Anhaltspunkte einer Rechtsverletzung nicht zumutbar. Bei Bekanntwerden von
            Rechtsverletzungen werden wir derartige Links umgehend entfernen.
          </p>
        </section>

        <section>
          <h2 className="text-base font-semibold text-foreground mb-2">Urheberrecht</h2>
          <p>
            Die durch die Seitenbetreiber erstellten Inhalte und Werke auf diesen Seiten unterliegen
            dem deutschen Urheberrecht. Die Vervielfältigung, Bearbeitung, Verbreitung und jede Art
            der Verwertung außerhalb der Grenzen des Urheberrechtes bedürfen der schriftlichen
            Zustimmung des jeweiligen Autors bzw. Erstellers. Downloads und Kopien dieser Seite sind
            nur für den privaten, nicht kommerziellen Gebrauch gestattet.
          </p>
          <p className="mt-2">
            Soweit die Inhalte auf dieser Seite nicht vom Betreiber erstellt wurden, werden die
            Urheberrechte Dritter beachtet. Insbesondere werden Inhalte Dritter als solche
            gekennzeichnet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden,
            bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden von Rechtsverletzungen
            werden wir derartige Inhalte umgehend entfernen.
          </p>
        </section>

        <div className="text-xs pt-4 border-t border-border space-y-1">
          <p className="text-amber-700 font-medium">
            Platzhalter in eckigen Klammern [ ] vor der Veröffentlichung durch echte Angaben ersetzen.
          </p>
          <p>
            <Link to="/datenschutz" className="text-primary underline">Datenschutzerklärung</Link>
            {' · '}
            <Link to="/agb" className="text-primary underline">AGB</Link>
            {' · '}
            <Link to="/cookies" className="text-primary underline">Cookie-Richtlinie</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

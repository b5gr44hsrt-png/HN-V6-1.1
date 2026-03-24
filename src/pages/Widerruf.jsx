import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft } from 'lucide-react';

export default function Widerruf() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-6">Widerrufsbelehrung</h1>
      <div className="prose prose-sm text-muted-foreground space-y-5">
        <section>
          <h2 className="text-base font-semibold text-foreground">Widerrufsrecht</h2>
          <p>
            Du hast das Recht, binnen 14 Tagen ohne Angabe von Gründen diesen Vertrag zu widerrufen.
            Die Widerrufsfrist beträgt 14 Tage ab dem Tag des Vertragsabschlusses.
          </p>
          <p>
            Um dein Widerrufsrecht auszuüben, musst du uns ([Dein Name], [Adresse], [E-Mail]) mittels
            einer eindeutigen Erklärung (z.B. per E-Mail) über deinen Entschluss, diesen Vertrag zu
            widerrufen, informieren.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Ausnahmen vom Widerrufsrecht</h2>
          <p>
            Das Widerrufsrecht erlischt bei digitalen Inhalten vorzeitig, wenn mit der Ausführung des
            Vertrags begonnen wurde und du ausdrücklich zugestimmt hast, dass wir vor Ablauf der
            Widerrufsfrist mit der Ausführung beginnen, und du deine Kenntnis davon bestätigt hast,
            dass du dadurch dein Widerrufsrecht verlierst.
          </p>
          <p>
            <strong>Konkret:</strong> Bei der Boost-Aktivierung wird um diese Zustimmung gebeten.
            Bei Abonnements (Pro, Premium) beginnt das Widerrufsrecht mit Vertragsschluss.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Folgen des Widerrufs</h2>
          <p>
            Wenn du diesen Vertrag widerrufst, erstatten wir dir alle Zahlungen, die wir erhalten haben,
            unverzüglich und spätestens binnen 14 Tagen ab dem Tag, an dem die Mitteilung über deinen
            Widerruf eingegangen ist. Für diese Rückzahlung verwenden wir dasselbe Zahlungsmittel.
          </p>
        </section>
        <section>
          <h2 className="text-base font-semibold text-foreground">Muster-Widerrufsformular</h2>
          <div className="bg-secondary rounded-xl p-4 text-sm">
            <p className="font-medium text-foreground mb-2">An: [Dein Name], [Adresse], [E-Mail]</p>
            <p>
              Hiermit widerrufe(n) ich/wir (*) den von mir/uns (*) abgeschlossenen Vertrag über den Kauf
              der folgenden Dienstleistung: _______________<br />
              Bestellt am: _______________<br />
              Name des/der Verbraucher(s): _______________<br />
              Anschrift des/der Verbraucher(s): _______________<br />
              Datum: _______________
            </p>
            <p className="text-xs mt-2">(*) Unzutreffendes streichen</p>
          </div>
        </section>
        <p className="text-xs pt-4 border-t border-border">
          ⚠️ Platzhalter ersetzen. Rechtliche Prüfung empfohlen. Stand: {new Date().toLocaleDateString('de-DE')}
        </p>
      </div>
    </div>
  );
}

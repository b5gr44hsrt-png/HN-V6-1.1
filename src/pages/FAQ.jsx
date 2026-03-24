import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/index';
import { ArrowLeft, ChevronDown, ChevronUp, MessageCircle } from 'lucide-react';

const FAQS = [
  {
    category: 'Allgemein',
    items: [
      { q: 'Was ist HilfeNebenan?', a: 'HilfeNebenan ist eine Plattform, die Menschen in der Nachbarschaft zusammenbringt. Auftraggeber können kleine Alltagsaufgaben einstellen – Helfer können diese gegen Vergütung übernehmen.' },
      { q: 'Ist die Nutzung kostenlos?', a: 'Ja! Aufträge erstellen, annehmen und bewerten ist dauerhaft kostenlos. Optionale kostenpflichtige Features (Boost, Pro, Premium) helfen uns, die Plattform zu betreiben.' },
      { q: 'Für wen ist die App geeignet?', a: 'Für alle, die gelegentlich Hilfe im Alltag brauchen oder sich etwas dazuverdienen möchten – Studenten, Rentner, Handwerker, Nachbarn.' },
    ],
  },
  {
    category: 'Aufträge',
    items: [
      { q: 'Wie erstelle ich einen Auftrag?', a: 'Klicke auf „Auftrag erstellen", fülle Titel, Kategorie, Ort und Preis aus und klicke auf „Veröffentlichen". Dein Auftrag ist sofort sichtbar.' },
      { q: 'Wann wird meine Adresse sichtbar?', a: 'Die genaue Adresse wird erst nach Annahme des Auftrags für den Helfer sichtbar. Öffentlich sieht man nur den Stadtteil.' },
      { q: 'Kann ich einen Auftrag stornieren?', a: 'Ja, solange der Auftrag noch „Offen" ist, kannst du ihn jederzeit löschen. Bei laufenden Aufträgen wende dich bitte per Chat an den Helfer.' },
      { q: 'Was bedeutet „Express / Sofort"?', a: 'Aufträge mit Express-Markierung werden besonders hervorgehoben und haben dringende Priorität. Du kannst außerdem einen Boost kaufen, um noch mehr Sichtbarkeit zu erhalten.' },
    ],
  },
  {
    category: 'Bezahlung',
    items: [
      { q: 'Wie wird bezahlt?', a: 'Du wählst beim Erstellen des Auftrags die Zahlungsart: Bar, PayPal, Überweisung oder nach Vereinbarung. Die Abwicklung erfolgt direkt zwischen Auftraggeber und Helfer.' },
      { q: 'Muss ich als Helfer meine Einnahmen versteuern?', a: 'Gelegentliche Nachbarschaftshilfe bis ca. 600 € pro Jahr ist in der Regel steuerlich unproblematisch. Bei regelmäßiger Tätigkeit können Einkommensteuer- und Sozialversicherungspflicht entstehen. Im Zweifel einen Steuerberater konsultieren.' },
      { q: 'Fallen Plattformgebühren an?', a: 'Derzeit fallen keine Transaktionsgebühren an. In Zukunft ist eine Plattformgebühr von 5 % bei erfolgreich abgeschlossenen Aufträgen geplant.' },
    ],
  },
  {
    category: 'Datenschutz & Sicherheit',
    items: [
      { q: 'Wer sieht meine Telefonnummer?', a: 'Deine Telefonnummer ist nur für den jeweiligen Auftragspartner sichtbar – und erst nach Annahme des Auftrags. Öffentlich wird sie nie angezeigt.' },
      { q: 'Wie werden meine Daten gespeichert?', a: 'In der aktuellen Demo-Version werden Daten lokal in deinem Browser (localStorage) gespeichert. In der Produktionsversion werden sie verschlüsselt auf sicheren Servern gespeichert.' },
      { q: 'Kann ich mein Konto löschen?', a: 'Ja. Du kannst jederzeit alle deine Daten löschen. Wende dich dazu an uns per E-Mail oder nutze die Funktion in den Kontoeinstellungen (in der Produktionsversion verfügbar).' },
      { q: 'Ist die Plattform DSGVO-konform?', a: 'Wir verarbeiten deine Daten gemäß DSGVO. Details findest du in unserer Datenschutzerklärung. Du hast jederzeit das Recht auf Auskunft, Berichtigung und Löschung deiner Daten.' },
    ],
  },
  {
    category: 'Mitgliedschaft & Boost',
    items: [
      { q: 'Was ist der Unterschied zwischen Pro und Premium?', a: 'Pro (4,99 €/Monat) richtet sich an aktive Helfer: unlimitierte Kontaktanfragen, Pro-Badge, Prioritätsbenachrichtigungen. Premium (9,99 €/Monat) umfasst zusätzlich: keine Werbung, Statistiken, monatlicher Boost-Credit, Premium-Badge und Early Access.' },
      { q: 'Was bewirkt ein Auftrag-Boost?', a: 'Ein geboosteter Auftrag erscheint 7 Tage lang ganz oben in der Liste mit einem farbigen Banner. Helfer in deiner Nähe werden per Push-Benachrichtigung informiert. Preis: 1,99 € einmalig.' },
      { q: 'Kann ich ein Abo jederzeit kündigen?', a: 'Ja. Abonnements sind monatlich kündbar. Die Kündigung muss mind. 24 Stunden vor dem nächsten Abrechnungsdatum erfolgen.' },
    ],
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-border last:border-0">
      <button className="w-full flex items-center justify-between py-4 text-left gap-4" onClick={() => setOpen(p => !p)}>
        <span className="font-medium text-sm text-foreground">{q}</span>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
      </button>
      {open && <p className="pb-4 text-sm text-muted-foreground leading-relaxed">{a}</p>}
    </div>
  );
}

export default function FAQ() {
  const navigate = useNavigate();
  return (
    <div className="max-w-2xl mx-auto px-4 md:px-8 py-6">
      <Button variant="ghost" className="mb-6 -ml-2" onClick={() => navigate(-1)}>
        <ArrowLeft className="w-4 h-4 mr-2" /> Zurück
      </Button>
      <h1 className="text-2xl font-bold mb-2">Häufige Fragen (FAQ)</h1>
      <p className="text-muted-foreground mb-8">Hier findest du Antworten auf die häufigsten Fragen.</p>

      <div className="space-y-6">
        {FAQS.map(section => (
          <div key={section.category}>
            <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">{section.category}</h2>
            <div className="bg-card border border-border rounded-2xl px-4">
              {section.items.map(item => <FaqItem key={item.q} {...item} />)}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 p-5 bg-primary/5 border border-primary/20 rounded-2xl text-center">
        <MessageCircle className="w-8 h-8 text-primary mx-auto mb-2" />
        <h3 className="font-semibold text-foreground mb-1">Deine Frage nicht dabei?</h3>
        <p className="text-sm text-muted-foreground mb-3">Schreib uns – wir helfen dir gerne weiter.</p>
        <Button variant="outline" className="rounded-xl"
          onClick={() => toast && window.location.assign('mailto:support@hilfenebenan.de')}>
          support@hilfenebenan.de
        </Button>
      </div>
    </div>
  );
}

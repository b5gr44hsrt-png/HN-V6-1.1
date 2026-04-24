// POST /api/contact
// Sendet Kontaktformular-Nachrichten per E-Mail via Resend

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

const TOPIC_LABELS = {
  allgemein: 'Allgemeine Frage',
  technisch: 'Technisches Problem',
  zahlung: 'Zahlung / Abrechnung',
  streit: 'Streitfall / Beschwerde',
  datenschutz: 'Datenschutz / Datenauskunft',
  missbrauch: 'Missbrauch melden',
};

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name, email, topic, message } = req.body ?? {};
  if (!name || !email || !message) return res.status(400).json({ error: 'Pflichtfelder fehlen' });

  const topicLabel = TOPIC_LABELS[topic] || topic || 'Allgemein';

  try {
    await resend.emails.send({
      from: 'HilfeNebenan <noreply@hilfenebenan.de>',
      to: ['support@hilfenebenan.de'],
      replyTo: email,
      subject: `[Kontaktformular] ${topicLabel} – ${name}`,
      html: `
        <h2>Neue Kontaktanfrage über HilfeNebenan</h2>
        <p><strong>Name:</strong> ${escHtml(name)}</p>
        <p><strong>E-Mail:</strong> <a href="mailto:${escHtml(email)}">${escHtml(email)}</a></p>
        <p><strong>Thema:</strong> ${escHtml(topicLabel)}</p>
        <hr />
        <p><strong>Nachricht:</strong></p>
        <p>${escHtml(message).replace(/\n/g, '<br>')}</p>
      `,
    });
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Resend contact error:', err);
    return res.status(500).json({ error: 'Fehler beim Senden der E-Mail.' });
  }
}

// POST /api/report
// Sendet Missbrauchsmeldungen aus dem Chat per E-Mail via Resend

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

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { taskId, reporterEmail } = req.body ?? {};
  if (!taskId) return res.status(400).json({ error: 'taskId fehlt' });

  try {
    await resend.emails.send({
      from: 'HilfeNebenan <noreply@hilfenebenan.de>',
      to: ['support@hilfenebenan.de'],
      subject: `[Missbrauch] Chat-Meldung – Auftrag ${taskId}`,
      html: `
        <h2>Missbrauchsmeldung aus dem Chat</h2>
        <p><strong>Auftrag-ID:</strong> ${escHtml(String(taskId))}</p>
        <p><strong>Gemeldet von:</strong> ${escHtml(reporterEmail || 'unbekannt')}</p>
        <p><em>Bitte den Chat und die Beteiligten prüfen.</em></p>
      `,
    });
    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('Resend report error:', err);
    return res.status(500).json({ error: 'Fehler beim Senden der Meldung.' });
  }
}

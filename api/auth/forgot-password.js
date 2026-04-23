// POST /api/auth/forgot-password
// Body: { email: string }
// Generiert einen Supabase Recovery-Link und versendet ihn als gebrandete E-Mail via Resend.

import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

const resend = new Resend(process.env.RESEND_API_KEY);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email } = req.body ?? {};
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Gültige E-Mail-Adresse erforderlich.' });
  }

  const origin = process.env.VITE_APP_URL || req.headers.origin || 'https://hilfe-nebenan.de';
  const redirectTo = `${origin}/passwort-reset`;

  try {
    // Supabase Admin API: Recovery-Link generieren
    const { data, error } = await supabaseAdmin.auth.admin.generateLink({
      type: 'recovery',
      email,
      options: { redirectTo },
    });

    if (error) {
      // Für Sicherheit: Auch bei unbekannter E-Mail Success zurückgeben
      console.error('Supabase generateLink error:', error.message);
      return res.status(200).json({ success: true });
    }

    const resetUrl = data?.properties?.action_link;
    if (!resetUrl) {
      console.error('No action_link in response');
      return res.status(200).json({ success: true });
    }

    // Gebrandete E-Mail via Resend senden
    await resend.emails.send({
      from: 'HilfeNebenan <no-reply@hilfenebenan.de>',
      to: [email],
      subject: 'Dein Passwort zurücksetzen – HilfeNebenan',
      html: `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f4f7f6;font-family:Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7f6;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
          style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 2px 16px rgba(0,0,0,0.07);">

          <!-- Header -->
          <tr>
            <td style="background:#22c55e;padding:32px 40px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:-0.5px;">
                🏡 HilfeNebenan
              </h1>
              <p style="margin:6px 0 0;color:rgba(255,255,255,0.85);font-size:14px;">
                Nachbarschaftshilfe – einfach &amp; sicher
              </p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px 40px 32px;">
              <h2 style="margin:0 0 12px;color:#1a1a1a;font-size:20px;font-weight:600;">
                Passwort zurücksetzen
              </h2>
              <p style="margin:0 0 24px;color:#555;font-size:15px;line-height:1.6;">
                Du hast eine Anfrage zum Zurücksetzen deines Passworts erhalten.
                Klicke auf den Button unten, um ein neues Passwort festzulegen.
              </p>

              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin:0 auto 28px;">
                <tr>
                  <td style="background:#22c55e;border-radius:12px;">
                    <a href="${resetUrl}"
                      style="display:inline-block;padding:14px 32px;color:#ffffff;font-size:15px;
                             font-weight:600;text-decoration:none;border-radius:12px;">
                      Passwort zurücksetzen →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 8px;color:#888;font-size:13px;line-height:1.5;">
                Dieser Link ist <strong>1 Stunde</strong> gültig. Falls du keine Passwort-Zurücksetzung
                angefordert hast, kannst du diese E-Mail ignorieren.
              </p>
              <p style="margin:0;color:#aaa;font-size:12px;">
                Falls der Button nicht funktioniert, kopiere diesen Link in deinen Browser:<br />
                <span style="color:#22c55e;word-break:break-all;">${resetUrl}</span>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f9fafb;padding:20px 40px;border-top:1px solid #e5e7eb;">
              <p style="margin:0;color:#aaa;font-size:12px;text-align:center;">
                HilfeNebenan · Deine Nachbarschaftshilfe-Plattform<br />
                <a href="${origin}/impressum" style="color:#aaa;text-decoration:underline;">Impressum</a>
                &nbsp;·&nbsp;
                <a href="${origin}/datenschutz" style="color:#aaa;text-decoration:underline;">Datenschutz</a>
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error('forgot-password error:', err.message);
    // Kein Fehler nach außen – verhindert E-Mail-Enumeration
    return res.status(200).json({ success: true });
  }
}

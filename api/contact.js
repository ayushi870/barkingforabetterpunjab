// Contact form mailer (Vercel serverless function).
// Sends website enquiries through Hostinger SMTP.
// All credentials come from environment variables set in the Vercel dashboard;
// nothing secret is stored in this repository.
//
// Required env vars: SMTP_USER, SMTP_PASS
// Optional: SMTP_HOST (smtp.hostinger.com), SMTP_PORT (465),
//           MAIL_TO (barkingforabetterpunjab@gmail.com), ALLOWED_ORIGINS
const nodemailer = require('nodemailer');

const ORIGINS = (process.env.ALLOWED_ORIGINS ||
  'https://barkingforabetterpunjab.org,https://www.barkingforabetterpunjab.org').split(',').map(s => s.trim());
const MAIL_TO = process.env.MAIL_TO || 'barkingforabetterpunjab@gmail.com';
const FIELDS = [['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['subject', 'Subject'], ['message', 'Message']];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clean = (s, n) => String(s == null ? '' : s).replace(/\r/g, '').trim().slice(0, n);

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (ORIGINS.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Method not allowed' });
  if (!ORIGINS.includes(origin)) return res.status(403).json({ success: false, message: 'Forbidden' });

  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch { b = {}; } }
  if (b._honey) return res.status(200).json({ success: true }); // bot trap: pretend success, send nothing

  const d = {
    name: clean(b.name, 120), email: clean(b.email, 200), phone: clean(b.phone, 40),
    subject: clean(b.subject, 120), message: clean(b.message, 5000)
  };
  if (d.name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email) || !d.subject || d.message.length < 10)
    return res.status(400).json({ success: false, message: 'Please check the form fields.' });

  if (!process.env.SMTP_USER || !process.env.SMTP_PASS)
    return res.status(500).json({ success: false, message: 'Mail is not configured.' });

  const port = Number(process.env.SMTP_PORT || 465);
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.hostinger.com', port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });

  const rows = FIELDS.map(([k, l]) => `<tr><th align="left" style="padding:8px 12px;background:#FFF3D6;border:1px solid #eee">${l}</th><td style="padding:8px 12px;border:1px solid #eee;white-space:pre-wrap">${esc(d[k] || '—')}</td></tr>`).join('');
  try {
    const info = await transport.sendMail({
      from: { name: 'Barking for a Better Punjab Website', address: process.env.SMTP_USER },
      to: MAIL_TO,
      replyTo: { name: d.name, address: d.email },
      subject: `New website enquiry: ${d.subject} — ${d.name}`,
      text: FIELDS.map(([k, l]) => `${l}: ${d[k] || '—'}`).join('\n') + '\n\nSent from the contact form on barkingforabetterpunjab.org',
      html: `<p>New message from the contact form on barkingforabetterpunjab.org:</p><table style="border-collapse:collapse;font-family:Arial,sans-serif;font-size:14px">${rows}</table><p style="color:#777;font-size:12px">Reply to this email to answer ${esc(d.name)} directly.</p>`
    });
    // Only report success once the SMTP server has accepted the message for the recipient.
    if (!info.accepted || !info.accepted.length) throw new Error('Recipient rejected');
    return res.status(200).json({ success: true, message: 'Sent' });
  } catch (err) {
    console.error('SMTP send failed:', err && err.message);
    return res.status(502).json({ success: false, message: 'Could not send email.' });
  }
};

import nodemailer from 'nodemailer';
import mongoose from 'mongoose';
import Settings from '../models/Settings.js';
import { clientUrl } from '../utils/helper.js';

let transporter;
let transporterKey = '';

const resolveMailConfig = async () => {
  let db = null;
  if (mongoose.connection.readyState === 1) {
    try {
      db = await Settings.findOne({ key: 'global' }).select('+smtpPass').lean();
    } catch { /* ignore when DB unavailable */ }
  }
  const host = db?.smtpHost || '';
  const port = Number(db?.smtpPort) || 587;
  const user = db?.smtpUser || '';
  const pass = db?.smtpPass || '';
  const from = db?.emailFrom || (user ? `CVCraft <${user}>` : 'CVCraft <asadokz18@gmail.com>');
  return { host, port, user, pass, from };
};

const getTransporter = ({ host, port, user, pass }) => {
  const key = `${host}:${port}:${user}:${pass}`;
  if (!transporter || transporterKey !== key) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
    transporterKey = key;
  }
  return transporter;
};

const layout = (title, body, cta) => `
<!doctype html><html><body style="margin:0;background:#f4f5fb;font-family:Segoe UI,Arial,sans-serif;color:#1f2937">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 12px"><tr><td align="center">
    <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 4px 18px rgba(15,23,42,.06)">
      <tr><td style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:22px 28px;color:#fff;font-size:20px;font-weight:700">CVCraft</td></tr>
      <tr><td style="padding:28px">
        <h1 style="font-size:20px;margin:0 0 12px">${title}</h1>
        <div style="font-size:15px;line-height:1.6;color:#475569">${body}</div>
        ${cta ? `<p style="margin:26px 0"><a href="${cta.url}" style="background:#4f46e5;color:#fff;text-decoration:none;padding:12px 22px;border-radius:10px;font-weight:600;display:inline-block">${cta.label}</a></p>
        <p style="font-size:12px;color:#94a3b8;word-break:break-all">If the button doesn't work, copy this link: ${cta.url}</p>` : ''}
      </td></tr>
      <tr><td style="padding:16px 28px;background:#f8fafc;font-size:12px;color:#94a3b8">Build Your CV. Shape Your Future.</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

/**
 * Sends an email. When SMTP is not configured (local development) the email is logged
 * to the console so flows such as verification and password reset remain testable.
 */
export const sendEmail = async ({ to, subject, html, text }) => {
  const cfg = await resolveMailConfig();
  if (!cfg.host || !cfg.user || !cfg.pass) {
    console.log(`\n📧 [DEV EMAIL – SMTP not configured]\nTo: ${to}\nSubject: ${subject}\n${text || ''}\n`);
    return { delivered: false };
  }
  await getTransporter(cfg).sendMail({ from: cfg.from, to, subject, html, text });
  return { delivered: true };
};

export const sendTestEmail = (to) =>
  sendEmail({
    to,
    subject: 'CVCraft SMTP test email',
    text: 'Your CVCraft SMTP configuration is working correctly.',
    html: layout('SMTP Connected', 'Your CVCraft email configuration is working properly and ready to send verification and password reset emails.'),
  });

export const sendVerificationEmail = (user, token) => {
  const url = `${clientUrl()}/verify-email/${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Verify your CVCraft email',
    text: `Hi ${user.name}, verify your email: ${url}`,
    html: layout(`Welcome, ${user.name}!`, 'Please confirm your email address to secure your account. This link expires in 24 hours.', { url, label: 'Verify Email' }),
  });
};

export const sendPasswordResetEmail = (user, token) => {
  const url = `${clientUrl()}/reset-password/${token}`;
  return sendEmail({
    to: user.email,
    subject: 'Reset your CVCraft password',
    text: `Reset your password (valid 30 minutes): ${url}`,
    html: layout('Reset your password', 'We received a request to reset your password. This link is valid for 30 minutes. If you did not request this, you can safely ignore this email.', { url, label: 'Reset Password' }),
  });
};

export const sendPasswordChangedEmail = (user) =>
  sendEmail({
    to: user.email,
    subject: 'Your CVCraft password was changed',
    text: 'Your password was changed. If this was not you, reset it immediately.',
    html: layout('Password changed', 'Your CVCraft password was just changed. If this wasn\'t you, please reset your password immediately and contact support.'),
  });

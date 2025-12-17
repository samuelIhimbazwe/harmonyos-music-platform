import nodemailer from 'nodemailer';
import { config } from '../config.js';

let transporter = null;
const configured = Boolean(config.smtpHost && config.smtpPort && config.smtpUser && config.smtpPass);

if (configured) {
  transporter = nodemailer.createTransport({
    host: config.smtpHost,
    port: config.smtpPort,
    secure: config.smtpSecure || false,
    auth: {
      user: config.smtpUser,
      pass: config.smtpPass
    }
  });
}

export const sendEmail = async ({ to, subject, html, text }) => {
  if (!transporter) {
    // Fallback: log to console in non-configured environments (dev)
    console.log('Email sending skipped (no SMTP configured).');
    console.log('To:', to);
    console.log('Subject:', subject);
    console.log('Text:', text || html);
    return { ok: true, info: 'console-logged' };
  }

  const info = await transporter.sendMail({
    from: config.smtpFrom,
    to,
    subject,
    text,
    html
  });

  return info;
};

export const sendResetPasswordEmail = async (email, token) => {
  const link = `${config.frontendUrl.replace(/\/$/, '')}/?token=${encodeURIComponent(token)}`;
  const subject = 'Reset your HarmonyOS password';
  const html = `<p>Hi,</p>
    <p>We received a request to reset your password. Click the link below to reset it. This link expires shortly.</p>
    <p><a href="${link}">Reset password</a></p>
    <p>If you didn't request a password reset, you can ignore this email.</p>`;
  const text = `Reset your password: ${link}`;
  return sendEmail({ to: email, subject, html, text });
};

export const sendWelcomeEmail = async (email, name) => {
  const subject = 'Welcome to HarmonyOS';
  const html = `<p>Hi ${name || ''},</p><p>Welcome to HarmonyOS — your dashboard is ready.</p>`;
  const text = `Welcome to HarmonyOS, ${name || ''}`;
  return sendEmail({ to: email, subject, html, text });
};

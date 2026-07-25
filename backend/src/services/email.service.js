const nodemailer = require('nodemailer');
const env = require('../config/env');
const { templates } = require('../emails/templates');

let transporter;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.port === 465,
      auth: env.smtp.user ? { user: env.smtp.user, pass: env.smtp.pass } : undefined,
    });
  }
  return transporter;
}

async function sendMail({ to, subject, html, attachments }) {
  const mailer = getTransporter();
  try {
    return await mailer.sendMail({
      from: env.smtp.from,
      to,
      subject,
      html,
      attachments,
    });
  } catch (err) {
    // Email is a side effect, not something the core flow (register,
    // checkout, etc.) should die on. Log it clearly so it's not silently
    // lost, but let the caller's request still succeed.
    console.warn(`[email] Failed to send "${subject}" to ${to}: ${err.message}`);
    return null;
  }
}

// Convenience wrappers used throughout the app - keep call sites simple
// and templates centralized in src/emails/templates.js.
const emailService = {
  sendVerificationEmail: (user, token) => {
    const url = `${env.clientUrl}/verify-email?token=${token}`;
    return sendMail({
      to: user.email,
      subject: 'Verify your email',
      html: templates.verifyEmail({ name: user.firstName, url }),
    });
  },

  sendPasswordResetEmail: (user, token) => {
    const url = `${env.clientUrl}/reset-password?token=${token}`;
    return sendMail({
      to: user.email,
      subject: 'Reset your password',
      html: templates.resetPassword({ name: user.firstName, url }),
    });
  },

  sendPurchaseConfirmation: (user, order) => {
    return sendMail({
      to: user.email,
      subject: 'Your purchase is confirmed',
      html: templates.purchaseConfirmation({ name: user.firstName, order }),
    });
  },

  sendCertificateIssued: (user, course, certificateUrl) => {
    return sendMail({
      to: user.email,
      subject: `Your certificate for ${course.title} is ready`,
      html: templates.certificateIssued({ name: user.firstName, course, certificateUrl }),
    });
  },

  sendCampaign: (to, subject, html) => sendMail({ to, subject, html }),
};

module.exports = emailService;

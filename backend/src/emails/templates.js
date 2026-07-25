// Minimal, dependency-free HTML email templates. Swap these for a proper
// templating engine (MJML, Handlebars) as the platform grows.

const wrapper = (title, bodyHtml) => `
<!DOCTYPE html>
<html>
  <body style="font-family: -apple-system, Arial, sans-serif; background:#f6f5f2; padding:32px;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;padding:32px;">
      <h2 style="color:#12172b;margin-top:0;">${title}</h2>
      ${bodyHtml}
      <p style="color:#8a8a8a;font-size:12px;margin-top:32px;">LearnHub &middot; Learn without limits</p>
    </div>
  </body>
</html>`;

const templates = {
  verifyEmail: ({ name, url }) =>
    wrapper(
      'Confirm your email address',
      `<p>Hi ${name},</p>
       <p>Thanks for joining LearnHub. Please confirm your email address to activate your account.</p>
       <p><a href="${url}" style="background:#1f6f5c;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;">Verify email</a></p>
       <p>If the button doesn't work, copy this link into your browser:<br/>${url}</p>`
    ),

  resetPassword: ({ name, url }) =>
    wrapper(
      'Reset your password',
      `<p>Hi ${name},</p>
       <p>We received a request to reset your password. This link expires in 1 hour.</p>
       <p><a href="${url}" style="background:#1f6f5c;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;">Reset password</a></p>
       <p>If you didn't request this, you can safely ignore this email.</p>`
    ),

  purchaseConfirmation: ({ name, order }) =>
    wrapper(
      'Purchase confirmed',
      `<p>Hi ${name},</p>
       <p>Your order <strong>${order.invoiceNumber || order.id}</strong> has been confirmed for
       <strong>${order.currency} ${order.total}</strong>.</p>
       <p>Your courses are now available in your dashboard.</p>`
    ),

  certificateIssued: ({ name, course, certificateUrl }) =>
    wrapper(
      'Certificate ready',
      `<p>Hi ${name},</p>
       <p>Congratulations on completing <strong>${course.title}</strong>! Your certificate is ready to download.</p>
       <p><a href="${certificateUrl}" style="background:#1f6f5c;color:#fff;padding:12px 20px;border-radius:8px;text-decoration:none;">Download certificate</a></p>`
    ),
};

module.exports = { templates };

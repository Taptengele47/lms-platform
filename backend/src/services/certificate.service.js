const crypto = require('crypto');
const prisma = require('../config/db');
const env = require('../config/env');
const emailService = require('./email.service');

// Called once an enrollment flips to completed: true. Idempotent - relies
// on the @@unique([userId, courseId]) constraint on Certificate, so calling
// this twice for the same completion is harmless.
async function issueCertificateIfEligible(userId, courseId) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || !course.hasCertificate) return null;

  const existing = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (existing) return existing;

  const certificateNo = `CERT-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(3)
    .toString('hex')
    .toUpperCase()}`;

  const certificate = await prisma.certificate.create({
    data: {
      userId,
      courseId,
      certificateNo,
      qrVerifyUrl: `${env.clientUrl}/certificates/verify/${certificateNo}`,
    },
  });

  const [user] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId } }),
    prisma.notification.create({
      data: {
        userId,
        type: 'CERTIFICATE_ISSUED',
        title: 'Certificate earned',
        message: `You completed "${course.title}" - your certificate is ready to download.`,
      },
    }),
  ]);

  if (user) await emailService.sendCertificateIssued(user, course, certificate.qrVerifyUrl);

  return certificate;
}

module.exports = { issueCertificateIfEligible };

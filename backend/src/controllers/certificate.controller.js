const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

// GET /certificates - the current user's issued certificates
const listMyCertificates = asyncHandler(async (req, res) => {
  const certificates = await prisma.certificate.findMany({
    where: { userId: req.user.id },
    include: { course: { select: { title: true, thumbnailUrl: true } } },
    orderBy: { issuedAt: 'desc' },
  });
  res.json({ success: true, data: certificates });
});

// GET /certificates/:id - public-ish detail, used by the QR verification link
const getCertificate = asyncHandler(async (req, res) => {
  const certificate = await prisma.certificate.findUnique({
    where: { id: req.params.id },
    include: {
      course: { select: { title: true } },
      user: { select: { firstName: true, lastName: true } },
    },
  });
  if (!certificate) throw ApiError.notFound('Certificate not found');
  res.json({ success: true, data: certificate });
});

// NOTE: automatic issuance (triggered when Enrollment.completed flips to true)
// and PDF/QR generation are not implemented yet - see README roadmap. When
// built, that logic belongs in a certificate.service.js called from
// enrollment.controller.js's updateLessonProgress once progress hits 100%.

// GET /admin/certificates - every certificate issued platform-wide
const listAllCertificates = asyncHandler(async (req, res) => {
  const certificates = await prisma.certificate.findMany({
    include: {
      course: { select: { title: true } },
      user: { select: { firstName: true, lastName: true, email: true } },
    },
    orderBy: { issuedAt: 'desc' },
  });
  res.json({ success: true, data: certificates });
});

// GET /certificates/:id/pdf - generated on demand, no stored file needed.
// Owner or admin only.
const downloadCertificatePdf = asyncHandler(async (req, res) => {
  const certificate = await prisma.certificate.findUnique({
    where: { id: req.params.id },
    include: {
      course: {
        include: {
          category: true,
          instructor: { select: { firstName: true, lastName: true } },
          sections: { include: { lessons: true } },
        },
      },
      user: true,
    },
  });
  if (!certificate) throw ApiError.notFound('Certificate not found');
  if (certificate.userId !== req.user.id && req.user.role !== 'ADMIN') {
    throw ApiError.forbidden();
  }

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: certificate.userId, courseId: certificate.courseId } },
  });

  const lessons = certificate.course.sections.flatMap((s) => s.lessons);
  const totalHours = (lessons.reduce((sum, l) => sum + l.durationSec, 0) / 3600).toFixed(1);
  const instructorName = `${certificate.course.instructor.firstName} ${certificate.course.instructor.lastName}`;

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([792, 612]); // landscape letter
  const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const bodyFont = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const { width, height } = page.getSize();
  const centered = (text, y, size, useFont = bodyFont, color = rgb(0.3, 0.3, 0.3)) =>
    page.drawText(text, { x: width / 2 - (text.length * size * 0.28), y, size, font: useFont, color });

  page.drawRectangle({ x: 20, y: 20, width: width - 40, height: height - 40, borderColor: rgb(0.12, 0.44, 0.36), borderWidth: 3 });
  centered('LearnHub', height - 75, 14, font, rgb(0.12, 0.44, 0.36));
  centered('Certificate of Completion', height - 130, 28, font, rgb(0.09, 0.09, 0.15));
  centered('This certifies that', height - 175, 14);
  centered(`${certificate.user.firstName} ${certificate.user.lastName}`, height - 215, 24, font, rgb(0.12, 0.44, 0.36));
  centered('has successfully completed the course', height - 250, 14);
  centered(certificate.course.title, height - 285, 18, font, rgb(0.09, 0.09, 0.15));
  centered(
    `${certificate.course.category.name} · ${certificate.course.level.replace('_', ' ')} · ${lessons.length} lessons · ${totalHours} hours`,
    height - 310, 11
  );
  if (enrollment) {
    centered(
      `Studied ${enrollment.enrolledAt.toDateString()} — ${(enrollment.completedAt || certificate.issuedAt).toDateString()}`,
      height - 330, 11
    );
  }
  centered(`Instructor: ${instructorName}`, height - 355, 11);

  page.drawText(`Certificate ID: ${certificate.certificateNo}`, { x: 60, y: 60, size: 10, font: bodyFont, color: rgb(0.5, 0.5, 0.5) });
  page.drawText(`Issued: ${certificate.issuedAt.toDateString()}`, { x: 60, y: 45, size: 10, font: bodyFont, color: rgb(0.5, 0.5, 0.5) });
  page.drawText('Issued by LearnHub — Learn without limits', { x: width - 340, y: 60, size: 10, font: bodyFont, color: rgb(0.5, 0.5, 0.5) });
  page.drawText(`Verify at: ${certificate.qrVerifyUrl}`, { x: width - 340, y: 45, size: 10, font: bodyFont, color: rgb(0.5, 0.5, 0.5) });

  const pdfBytes = await pdfDoc.save();
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${certificate.certificateNo}.pdf"`);
  res.send(Buffer.from(pdfBytes));
});

// GET /certificates/verify/:certificateNo - public, no auth (this is what the QR/link points to)
const verifyCertificate = asyncHandler(async (req, res) => {
  const certificate = await prisma.certificate.findUnique({
    where: { certificateNo: req.params.certificateNo },
    include: {
      course: { select: { title: true } },
      user: { select: { firstName: true, lastName: true } },
    },
  });
  if (!certificate) throw ApiError.notFound('Certificate not found');
  res.json({ success: true, data: certificate });
});

module.exports = {
  listMyCertificates,
  getCertificate,
  listAllCertificates,
  downloadCertificatePdf,
  verifyCertificate,
};
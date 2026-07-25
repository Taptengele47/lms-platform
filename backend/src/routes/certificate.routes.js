const express = require('express');
const controller = require('../controllers/certificate.controller');
const { authenticate } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', authenticate, controller.listMyCertificates);
router.get('/verify/:certificateNo', controller.verifyCertificate);
router.get('/:id/pdf', authenticate, controller.downloadCertificatePdf);
router.get('/:id', controller.getCertificate);

module.exports = router;

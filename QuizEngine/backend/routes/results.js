const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { submitQuiz, getMyResults, getAllResults, downloadCertificate } = require('../controllers/resultController');

router.post('/submit',            protect, submitQuiz);
router.get('/my',                 protect, getMyResults);
router.get('/all',                protect, adminOnly, getAllResults);
router.get('/:id/certificate',    protect, downloadCertificate);

module.exports = router;

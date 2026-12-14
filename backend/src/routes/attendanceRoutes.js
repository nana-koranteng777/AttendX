const express = require('express');
const controller = require('../controllers/attendanceController');
const requireAuth = require('../middleware/requireAuth');
const { requireRole } = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);
router.get('/sessions/active', controller.active);
router.post('/sessions', requireRole('lecturer'), controller.create);
router.put('/sessions/:sessionId', requireRole('lecturer'), controller.update);
router.post('/sessions/:sessionId/close', requireRole('lecturer'), controller.close);
router.get('/sessions/:sessionId/submissions', requireRole('lecturer'), controller.submissions);
router.post('/sessions/:sessionId/verify-location', requireRole('student'), controller.verify);
router.post('/sessions/:sessionId/submit', requireRole('student'), controller.submit);
router.get('/history', controller.history);
router.get('/students/:studentId', requireRole('lecturer'), controller.studentDetails);
router.get('/reports', requireRole('lecturer'), controller.report);

module.exports = router;

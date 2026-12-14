const express = require('express');
const controller = require('../controllers/courseController');
const requireAuth = require('../middleware/requireAuth');
const { requireRole } = require('../middleware/requireAuth');

const router = express.Router();
router.use(requireAuth);
router.get('/', controller.list);
router.get('/classrooms', controller.classrooms);
router.get('/available', requireRole('student'), controller.available);
router.post('/', requireRole('lecturer'), controller.create);
router.post('/:courseId/enroll', requireRole('student'), controller.enroll);
router.delete('/:courseId/students/:studentId', requireRole('lecturer'), controller.removeStudent);
router.get('/:courseId', controller.details);

module.exports = router;

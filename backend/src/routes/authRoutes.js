const express = require('express');
const controller = require('../controllers/authController');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

router.post('/register/student', (request, response) => controller.register({
  ...request,
  body: { ...request.body, role: 'student' },
}, response));
router.post('/register/lecturer', (request, response) => controller.register({
  ...request,
  body: { ...request.body, role: 'lecturer' },
}, response));
router.post('/login', controller.login);
router.post('/password/reset', controller.resetPassword);
router.use(requireAuth);
router.post('/logout', controller.logout);
router.get('/me', controller.current);
router.get('/profile', controller.profile);
router.put('/profile', controller.updateProfile);
router.put('/password', controller.changePassword);

module.exports = router;

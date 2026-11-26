const express = require('express');
const authController = require('../controllers/auth');
const authmiddleware = require('../middleware/authentication');
const router = express.Router();

router.post('/signup', authController.postSignup);
router.post('/login', authController.postLogin);
router.get('/user/me', authmiddleware.authenticate, authController.getMe);

module.exports = router;

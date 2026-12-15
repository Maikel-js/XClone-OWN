const express = require('express');
const router = express.Router();
const authController = require('../controller/auth.controller')

router.post('/register', authController.register)
router.post('/verify-email', authController.verifyEmail)
module.exports = router;
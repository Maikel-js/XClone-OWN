const express = require('express');
const router = express.Router();
const authController = require('../controller/auth.controller')
const { autenticateToken } = require('../middlewares/jwt.middleware')

router.post('/register', authController.register)

router.post('/verify-email', authController.verifyEmail)

router.post('/login', authController.login)

router.me('/me', autenticateToken, authController.me)

module.exports = router;
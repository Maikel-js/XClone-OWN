const express = require('express');
const router = express.Router();
const authController = require('../controller/auth.controller')

router.post('/login', (req, res) => {})

router.post('/register', authController.register)

module.exports = router;
// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/login
router.post('/login', authController.login);

// POST /api/auth/register 
// (Lưu ý: Register sẽ tạo user vào server được chỉ định ở header x-server)
router.post('/register', authController.register);

module.exports = router;
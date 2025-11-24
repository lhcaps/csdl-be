const express = require('express');
const router = express.Router();
const transferController = require('../controllers/transferController');

// POST /api/transfer/book - Endpoint để chuyển một cuốn sách
router.post('/book', transferController.transferBook);

module.exports = router;
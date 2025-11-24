const express = require('express');
const router = express.Router();
const queryController = require('../controllers/queryController');

// Endpoint duy nhất để xử lý mọi truy vấn động
// POST /api/query
router.post('/', queryController.executeQuery);

module.exports = router;
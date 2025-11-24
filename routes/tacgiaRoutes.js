const express = require('express');
const router = express.Router();
const tacgiaController = require('../controllers/tacgiaController');

// Định nghĩa các phương thức khớp với API Frontend gọi
router.get('/', tacgiaController.getTacgia);
router.post('/', tacgiaController.createTacgia);
router.put('/:id', tacgiaController.updateTacgia);
router.delete('/:id', tacgiaController.deleteTacgia);

module.exports = router;
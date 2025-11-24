const express = require('express');
const router = express.Router();
const sachController = require('../controllers/sachController');

// GET /api/sach - Lấy danh sách
router.get('/', sachController.getSach);

// POST /api/sach - Thêm mới
router.post('/', sachController.createSach);

// PUT /api/sach/:id - Cập nhật (VD: /api/sach/S001)
router.put('/:id', sachController.updateSach);

// DELETE /api/sach/:id - Xóa
router.delete('/:id', sachController.deleteSach);

module.exports = router;
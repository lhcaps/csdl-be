const express = require('express');
const router = express.Router();
const muonController = require('../controllers/muonController');

// GET /api/muon
router.get('/', muonController.getMuon);

// POST /api/muon
router.post('/', muonController.createMuon);
// PUT /api/muon/:id (Ví dụ: /api/muon/DG01_S001)
router.put('/:id', muonController.updateMuon);

module.exports = router;

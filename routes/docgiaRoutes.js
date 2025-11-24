const express = require('express');
const router = express.Router();
const docgiaController = require('../controllers/docgiaController');

// GET /api/docgia
router.get('/', docgiaController.getDocgia);

// POST /api/docgia
router.post('/', docgiaController.createDocgia);

// PUT /api/docgia/:id
router.put('/:id', docgiaController.updateDocgia);

// DELETE /api/docgia/:id
router.delete('/:id', docgiaController.deleteDocgia);

module.exports = router;

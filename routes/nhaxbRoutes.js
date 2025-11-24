const express = require('express');
const router = express.Router();
const nhaxbController = require('../controllers/nhaxbController');

// GET /api/nhaxb
router.get('/', nhaxbController.getNhaxb);

// POST /api/nhaxb
router.post('/', nhaxbController.createNhaxb);

// PUT /api/nhaxb/:id
router.put('/:id', nhaxbController.updateNhaxb);

// DELETE /api/nhaxb/:id
router.delete('/:id', nhaxbController.deleteNhaxb);

module.exports = router;

const router = require('express').Router();
const ctrl = require('../controllers/leadController');

// Public lead submission endpoint (no auth required)
router.post('/', ctrl.captureWebsiteLead);

module.exports = router;


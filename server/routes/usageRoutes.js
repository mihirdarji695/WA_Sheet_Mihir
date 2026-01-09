const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/usageController');

const router = express.Router();

router.post('/usage/log', protect, ctrl.createLog);
router.post('/usage/batch', protect, ctrl.createBatchLogs);

router.get('/usage/logs', protect, ctrl.listLogs);
router.get('/usage/stats', protect, ctrl.stats);

module.exports = router;

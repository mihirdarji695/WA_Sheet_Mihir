const express = require('express');
const rateLimit = require('express-rate-limit');
const { protect } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/messageController');

const router = express.Router();

const queueLimiter = rateLimit({ windowMs: 60 * 1000, max: 120 });

router.post('/messages/queue', protect, queueLimiter, ctrl.queueMessages);
router.get('/messages/next', protect, ctrl.nextBatch);
router.patch('/messages/:id', protect, ctrl.updateStatus);
router.get('/messages', protect, ctrl.listByCampaign);

module.exports = router;

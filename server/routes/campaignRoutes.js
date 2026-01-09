const express = require('express');
const router = express.Router();
const {
    getCampaigns,
    createCampaign,
    getCampaignById,
    updateCampaign,
    logCampaignMessage,
    getCampaignLogs
} = require('../controllers/campaignController');
const { protect } = require('../middleware/authMiddleware');

router.get('/logs', protect, getCampaignLogs);
router.post('/log', protect, logCampaignMessage);
router.route('/').get(protect, getCampaigns).post(protect, createCampaign);
router
    .route('/:id')
    .get(protect, getCampaignById)
    .put(protect, updateCampaign);

module.exports = router;

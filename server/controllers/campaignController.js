const Campaign = require('../models/Campaign');
const mongoose = require('mongoose');
const { campaigns } = require('../utils/mockData');
const { v4: uuidv4 } = require('uuid');

exports.getCampaigns = async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const userCampaigns = campaigns.filter(c => c.user === req.user._id);
        return res.json(userCampaigns);
    }

    try {
        const campaigns = await Campaign.find({ user: req.user._id }).sort({ createdAt: -1 });
        res.json(campaigns);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createCampaign = async (req, res) => {
    const { name, sheetUrl, messageTemplate } = req.body;

    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const newCampaign = {
            _id: uuidv4(),
            user: req.user._id,
            name,
            sheetUrl,
            messageTemplate,
            status: 'draft',
            totalContacts: 0,
            sentCount: 0,
            failedCount: 0,
            createdAt: new Date()
        };
        campaigns.push(newCampaign);
        return res.status(201).json(newCampaign);
    }

    try {
        const campaign = new Campaign({
            user: req.user._id,
            name,
            sheetUrl,
            messageTemplate,
        });

        const createdCampaign = await campaign.save();
        res.status(201).json(createdCampaign);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.getCampaignById = async (req, res) => {
    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const campaign = campaigns.find(c => c._id === req.params.id);
        if (campaign && campaign.user === req.user._id) return res.json(campaign);
        return res.status(404).json({ message: 'Campaign not found' });
    }

    try {
        const campaign = await Campaign.findById(req.params.id);
        if (campaign && campaign.user.toString() === req.user._id.toString()) {
            res.json(campaign);
        } else {
            res.status(404).json({ message: 'Campaign not found' });
        }
    } catch (error) {
        res.status(404).json({ message: 'Campaign not found' });
    }
};

exports.updateCampaign = async (req, res) => {
    const { name, sheetUrl, messageTemplate, status } = req.body;

    // Mock Mode
    if (mongoose.connection.readyState !== 1) {
        const campaign = campaigns.find(c => c._id === req.params.id);
        if (campaign && campaign.user === req.user._id) {
            campaign.name = name || campaign.name;
            campaign.sheetUrl = sheetUrl || campaign.sheetUrl;
            campaign.messageTemplate = messageTemplate || campaign.messageTemplate;
            campaign.status = status || campaign.status;
            return res.json(campaign);
        }
        return res.status(404).json({ message: 'Campaign not found' });
    }

    try {
        const campaign = await Campaign.findById(req.params.id);

        if (campaign && campaign.user.toString() === req.user._id.toString()) {
            campaign.name = name || campaign.name;
            campaign.sheetUrl = sheetUrl || campaign.sheetUrl;
            campaign.messageTemplate = messageTemplate || campaign.messageTemplate;
            campaign.status = status || campaign.status;

            const updatedCampaign = await campaign.save();
            res.json(updatedCampaign);
        } else {
            res.status(404).json({ message: 'Campaign not found' });
        }
    } catch (error) {
        res.status(404).json({ message: 'Campaign not found' });
    }
};

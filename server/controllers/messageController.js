const Joi = require('joi');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const Message = require('../models/Message');
const mock = require('../utils/mockData');

const useMock = () => {
  if (typeof process.env.USE_MOCK !== 'undefined') {
    return String(process.env.USE_MOCK).toLowerCase() === 'true';
  }
  return mongoose.connection.readyState !== 1;
};

const queueSchema = Joi.object({
  campaignId: Joi.string().optional(),
  messages: Joi.array()
    .items(
      Joi.object({
        recipient: Joi.string().trim().min(5).required(),
        text: Joi.string().trim().min(1).required(),
        scheduledAt: Joi.date().optional()
      })
    )
    .min(1)
    .required()
});

exports.queueMessages = async (req, res) => {
  const { error, value } = queueSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
  if (error) return res.status(400).json({ message: 'Validation failed', details: error.details.map(d => d.message) });

  const userId = req.user._id || req.user.id;
  const { campaignId, messages } = value;

  if (useMock()) {
    mock.messages = mock.messages || [];
    const docs = messages.map(m => ({
      _id: require('uuid').v4(),
      user: String(userId),
      campaign: campaignId || null,
      recipient: String(m.recipient).trim(),
      text: String(m.text).trim(),
      status: 'queued',
      attempts: 0,
      error: null,
      scheduledAt: m.scheduledAt || null,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    mock.messages.push(...docs);
    return res.status(201).json({ count: docs.length });
  }

  const docs = messages.map(m => ({
    user: userId,
    campaign: campaignId || null,
    recipient: String(m.recipient).trim(),
    text: String(m.text).trim(),
    status: 'queued',
    scheduledAt: m.scheduledAt || null
  }));
  const created = await Message.insertMany(docs);
  res.status(201).json({ count: created.length });
};

exports.nextBatch = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const limit = Math.min(parseInt(req.query.limit || '20', 10), 50);

  if (useMock()) {
    mock.messages = mock.messages || [];
    const items = mock.messages
      .filter(m => String(m.user) === String(userId) && m.status === 'queued')
      .sort((a, b) => a.createdAt - b.createdAt)
      .slice(0, limit);
    for (const m of items) {
      m.status = 'processing';
      m.updatedAt = new Date();
    }
    return res.json(items);
  }

  const items = await Message.find({ user: userId, status: 'queued' })
    .sort({ createdAt: 1 })
    .limit(limit);
  const ids = items.map(i => i._id);
  if (ids.length) {
    await Message.updateMany({ _id: { $in: ids } }, { $set: { status: 'processing' } });
  }
  res.json(items);
};

exports.updateStatus = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { id } = req.params;
  const { status, error } = req.body;
  if (!['sent', 'failed', 'cancelled'].includes(status)) return res.status(400).json({ message: 'Invalid status' });

  if (useMock()) {
    mock.messages = mock.messages || [];
    const idx = mock.messages.findIndex(m => String(m._id) === String(id) && String(m.user) === String(userId));
    if (idx === -1) return res.status(404).json({ message: 'Message not found' });
    const doc = mock.messages[idx];
    doc.status = status;
    doc.attempts = (doc.attempts || 0) + 1;
    if (status === 'sent') doc.sentAt = new Date();
    if (error) doc.error = String(error);
    doc.updatedAt = new Date();
    return res.json({ ok: true });
  }

  const update = { status, $inc: { attempts: 1 } };
  if (status === 'sent') update.sentAt = new Date();
  if (error) update.error = String(error);
  const doc = await Message.findOneAndUpdate({ _id: id, user: userId }, update, { new: true });
  if (!doc) return res.status(404).json({ message: 'Message not found' });
  res.json({ ok: true });
};

exports.listByCampaign = async (req, res) => {
  const userId = req.user._id || req.user.id;
  const { campaignId } = req.query;

  if (useMock()) {
    mock.messages = mock.messages || [];
    let items = mock.messages.filter(m => String(m.user) === String(userId));
    if (campaignId) items = items.filter(m => String(m.campaign) === String(campaignId));
    items = items.sort((a, b) => b.createdAt - a.createdAt).slice(0, 200);
    return res.json(items);
  }

  const q = { user: userId };
  if (campaignId) q.campaign = campaignId;
  const items = await Message.find(q).sort({ createdAt: -1 }).limit(200);
  res.json(items);
};

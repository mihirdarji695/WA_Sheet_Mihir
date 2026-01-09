const mongoose = require('mongoose');
const UsageLog = require('../models/UsageLog');
const { users } = require('../utils/mockData');

const useMock = () => {
  if (typeof process.env.USE_MOCK !== 'undefined') return process.env.USE_MOCK === 'true';
  return mongoose.connection.readyState !== 1;
};

exports.createLog = async (req, res) => {
  const { action, recipient, messageId, messageText, status, error, campaign, clientMeta } = req.body || {};
  if (!action) return res.status(400).json({ message: 'action is required' });

  if (useMock()) {
    const log = {
      _id: require('uuid').v4(),
      user: req.user._id || req.user.id,
      action,
      recipient,
      messageId,
      messageText,
      status: status || 'sent',
      error,
      campaign,
      clientMeta,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    // store in memory on req for simplicity in mock mode
    if (!req.app.locals.usageLogs) req.app.locals.usageLogs = [];
    req.app.locals.usageLogs.push(log);
    return res.status(201).json({ ok: true, id: log._id });
  }

  try {
    const log = await UsageLog.create({
      user: req.user._id || req.user.id,
      action,
      recipient,
      messageId,
      messageText,
      status: status || 'sent',
      error,
      campaign,
      clientMeta
    });
    return res.status(201).json({ ok: true, id: log._id });
  } catch (e) {
    console.error('createLog error', e);
    return res.status(500).json({ ok: false });
  }
};

exports.createBatchLogs = async (req, res) => {
  const { logs } = req.body; // Expects array of log objects
  if (!Array.isArray(logs) || logs.length === 0) {
    return res.status(400).json({ message: 'logs array is required' });
  }

  const userId = req.user._id || req.user.id;

  if (useMock()) {
    if (!req.app.locals.usageLogs) req.app.locals.usageLogs = [];
    const newLogs = logs.map(l => ({
      _id: require('uuid').v4(),
      user: userId,
      ...l,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    req.app.locals.usageLogs.push(...newLogs);
    return res.status(201).json({ ok: true, count: newLogs.length });
  }

  try {
    const logDocs = logs.map(l => ({
      user: userId,
      ...l
    }));
    await UsageLog.insertMany(logDocs);
    return res.status(201).json({ ok: true, count: logDocs.length });
  } catch (e) {
    console.error('createBatchLogs error', e);
    return res.status(500).json({ ok: false });
  }
};


exports.listLogs = async (req, res) => {
  const userId = req.user._id || req.user.id;
  if (useMock()) {
    const logs = (req.app.locals.usageLogs || []).filter(l => String(l.user) === String(userId)).sort((a, b) => b.createdAt - a.createdAt).slice(0, 500);
    return res.json(logs);
  }
  try {
    const logs = await UsageLog.find({ user: userId }).sort({ createdAt: -1 }).limit(500);
    return res.json(logs);
  } catch (e) {
    console.error('listLogs error', e);
    return res.status(500).json([]);
  }
};

exports.stats = async (req, res) => {
  const userId = req.user._id || req.user.id;
  if (useMock()) {
    const logs = (req.app.locals.usageLogs || []).filter(l => String(l.user) === String(userId));
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const sentToday = logs.filter(l => l.status === 'sent' && l.createdAt >= startOfDay).length;
    const failedToday = logs.filter(l => l.status === 'failed' && l.createdAt >= startOfDay).length;
    const monthlyCount = logs.filter(l => l.createdAt.getMonth() === today.getMonth() && l.createdAt.getFullYear() === today.getFullYear()).length;
    return res.json({ sentToday, failedToday, monthlyCount });
  }
  try {
    const today = new Date();
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const [sentToday, failedToday, monthlyCount] = await Promise.all([
      UsageLog.countDocuments({ user: userId, status: 'sent', createdAt: { $gte: startOfDay } }),
      UsageLog.countDocuments({ user: userId, status: 'failed', createdAt: { $gte: startOfDay } }),
      UsageLog.countDocuments({
        user: userId, createdAt: {
          $gte: new Date(today.getFullYear(), today.getMonth(), 1),
          $lt: new Date(today.getFullYear(), today.getMonth() + 1, 1)
        }
      })
    ]);
    return res.json({ sentToday, failedToday, monthlyCount });
  } catch (e) {
    console.error('stats error', e);
    return res.status(500).json({ sentToday: 0, failedToday: 0, monthlyCount: 0 });
  }
};

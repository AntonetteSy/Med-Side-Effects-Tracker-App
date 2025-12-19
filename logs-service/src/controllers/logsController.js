import SideEffectLog from '../models/SideEffectLog.js';
import Medication from '../models/Medication.js';

// GET all logs for user
export const getLogs = async (req, res) => {
  try {
    const logs = await SideEffectLog.find({ userId: req.userId })
      .populate('medicationId', 'name');
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET single log
export const getLogById = async (req, res) => {
  try {
    const log = await SideEffectLog.findOne({ _id: req.params.id, userId: req.userId })
      .populate('medicationId', 'name');
    if (!log) return res.status(404).json({ message: 'Log not found' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create log
export const createLog = async (req, res) => {
  try {
    const { medicationId, description, severity, timestamp } = req.body;

    const med = await Medication.findOne({ _id: medicationId, userId: req.userId });
    if (!med) return res.status(400).json({ message: 'Invalid medication ID' });

    const newLog = new SideEffectLog({
      userId: req.userId,
      medicationId,
      description,
      severity,
      timestamp: timestamp || new Date()
    });

    const savedLog = await newLog.save();
    res.status(201).json(savedLog);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT update log
export const updateLog = async (req, res) => {
  try {
    const log = await SideEffectLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    if (!log) return res.status(404).json({ message: 'Log not found' });
    res.json(log);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE log
export const deleteLog = async (req, res) => {
  try {
    const log = await SideEffectLog.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!log) return res.status(404).json({ message: 'Log not found' });
    res.json({ message: 'Log deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

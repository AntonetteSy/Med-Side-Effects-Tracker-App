import Medication from '../models/Medication.js';

// GET all medications for user
export const getMeds = async (req, res) => {
  try {
    const meds = await Medication.find({ userId: req.userId });
    res.json(meds);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET single medication
export const getMedById = async (req, res) => {
  try {
    const med = await Medication.findOne({ _id: req.params.id, userId: req.userId });
    if (!med) return res.status(404).json({ message: 'Medication not found' });
    res.json(med);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST create new medication
export const createMed = async (req, res) => {
  try {
    const newMed = new Medication({
      ...req.body,
      userId: req.userId
    });
    const savedMed = await newMed.save();
    res.status(201).json(savedMed);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// PUT update medication
export const updateMed = async (req, res) => {
  try {
    const med = await Medication.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      req.body,
      { new: true }
    );
    if (!med) return res.status(404).json({ message: 'Medication not found' });
    res.json(med);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// DELETE medication
export const deleteMed = async (req, res) => {
  try {
    const med = await Medication.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!med) return res.status(404).json({ message: 'Medication not found' });
    res.json({ message: 'Medication deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

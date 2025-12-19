import mongoose from 'mongoose';

const MedicationSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  name: { type: String, required: true },
  dose: String,
  frequency: String,
  startDate: { type: Date, default: Date.now },
  endDate: { type: Date, default: null },
}, { timestamps: true });

export default mongoose.model('Medication', MedicationSchema);
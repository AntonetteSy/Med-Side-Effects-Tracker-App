import mongoose from 'mongoose';

const SideEffectLogSchema = new mongoose.Schema({
  userId: { type: String, required: true }, // username from JWT
  medicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medication', required: true },
  description: { type: String, required: true },
  severity: { type: Number, min: 1, max: 10, required: true },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('SideEffectLog', SideEffectLogSchema);
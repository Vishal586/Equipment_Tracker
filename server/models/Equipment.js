import mongoose from 'mongoose';

export const STATUSES = ['Available', 'In use', 'Maintenance', 'Retired'];

const schema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, maxlength: 80 },
  type: { type: String, required: [true, 'Type is required'], trim: true, maxlength: 50 },
  status: { type: String, enum: { values: STATUSES, message: 'Invalid status' }, default: 'Available' },
}, { timestamps: true });
schema.index({ createdAt: -1 });

export default mongoose.model('Equipment', schema);

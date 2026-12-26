import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: 'Unknown',
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    website: {
      type: String,
      trim: true,
      default: '',
    },
    country: {
      type: String,
      trim: true,
      default: 'USA',
    },
    source: {
      type: String,
      enum: ['API', 'CSV', 'Manual'],
      default: 'Manual',
    },
    emailStatus: {
      type: String,
      enum: ['pending', 'valid', 'invalid'],
      default: 'pending',
    },
    buyerType: {
      type: String,
      enum: ['unclassified', 'B2B', 'Individual'],
      default: 'unclassified',
    },
    aiReason: {
      type: String,
      default: '',
    },
    emailed: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Lead = mongoose.model('Lead', leadSchema);
export default Lead;

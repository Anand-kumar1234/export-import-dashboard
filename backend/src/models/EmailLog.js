import mongoose from 'mongoose';

const emailLogSchema = new mongoose.Schema(
  {
    leadId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lead',
      required: true,
    },
    toEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    subject: {
      type: String,
      required: true,
    },
    attachmentName: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['sent', 'failed'],
      required: true,
    },
    error: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const EmailLog = mongoose.model('EmailLog', emailLogSchema);
export default EmailLog;

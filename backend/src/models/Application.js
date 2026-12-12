const mongoose = require('mongoose');

const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    jobLink: { type: String, trim: true, default: '' },
    dateApplied: { type: Date, required: true, default: Date.now },
    status: { type: String, enum: STATUSES, default: 'Applied' },
    notes: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

applicationSchema.statics.STATUSES = STATUSES;

module.exports = mongoose.model('Application', applicationSchema);

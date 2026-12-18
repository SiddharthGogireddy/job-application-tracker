const mongoose = require('mongoose');

const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];
const validDate = (value) => !value || value.getUTCFullYear() >= 1000;
const dateMessage = 'Year must be 1000 or later';

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company is required'],
      trim: true,
      maxlength: [100, 'Company must be at most 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role is required'],
      trim: true,
      maxlength: [100, 'Role must be at most 100 characters'],
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: ' + STATUSES.join(', ') },
      default: 'applied',
    },
    location: { type: String, trim: true, maxlength: [100, 'Location must be at most 100 characters'] },
    jobUrl: {
      type: String,
      trim: true,
      // Empty is allowed; anything else must be an http(s) link.
      validate: {
        validator: (v) => !v || /^https?:\/\/\S+$/i.test(v),
        message: 'Job URL must start with http:// or https://',
      },
    },
    appliedDate: { type: Date, validate: { validator: validDate, message: dateMessage } },
    followUpDate: { type: Date, validate: { validator: validDate, message: dateMessage } },
    notes: { type: String, trim: true, maxlength: [1000, 'Notes must be at most 1000 characters'] },
  },
  { timestamps: true }
);

// A follow-up can't be scheduled before the application was sent.
applicationSchema.pre('validate', function (next) {
  if (this.appliedDate && this.followUpDate && this.followUpDate < this.appliedDate) {
    this.invalidate('followUpDate', 'Follow-up date cannot be before the applied date');
  }
  next();
});

module.exports = mongoose.model('Application', applicationSchema);
module.exports.STATUSES = STATUSES;

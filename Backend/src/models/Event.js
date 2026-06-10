const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
  {
    title:        { type: String, required: true, trim: true },
    category:     { type: String, required: true },
    description:  { type: String, default: '' },
    date:         { type: String }, // "May 12, 2026"
    dateRaw:      { type: String }, // "2026-05-12"
    time:         { type: String },
    endTime:      { type: String },
    location:     { type: String },
    building:     { type: String },
    capacity:     { type: Number, default: 0 },
    registered:   { type: Number, default: 0 },
    organizer:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    organizerName:{ type: String },
    approvalStatus: {
      type: String,
      enum: ['Approved', 'Pending', 'Rejected'],
      default: 'Pending',
    },
    rejectionReason: { type: String },
    tags:           [{ type: String }],
    fundingGoal:    { type: Number, default: 0 },
    fundingReceived:{ type: Number, default: 0 },
    imageUrl:       { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', EventSchema);

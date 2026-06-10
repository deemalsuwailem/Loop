const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
  {
    userId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type:    { type: String, enum: ['reminder', 'update', 'registration'], required: true },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    time:    { type: String },
    unread:  { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', NotificationSchema);

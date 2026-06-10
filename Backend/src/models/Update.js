const mongoose = require('mongoose');

const UpdateSchema = new mongoose.Schema(
  {
    organizerId:      { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    organizerName:    { type: String },
    content:          { type: String, required: true },
    date:             { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Update', UpdateSchema);

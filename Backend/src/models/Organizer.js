const mongoose = require('mongoose');

const OrganizerSchema = new mongoose.Schema(
  {
    userId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    legacyId:     { type: String }, // demo data compat e.g. 'org-001'
    name:         { type: String, required: true },
    description:  { type: String, default: '' },
    email:        { type: String },
    twitter:      { type: String },
    linkedin:     { type: String },
    followersCount:{ type: Number, default: 0 },
    eventCount:   { type: Number, default: 0 },
    followers:    [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Organizer', OrganizerSchema);

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    firstName:   { type: String, required: true, trim: true },
    lastName:    { type: String, required: true, trim: true },
    displayName: { type: String, trim: true },
    email:       { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:    { type: String, required: true, select: false },
    universityId:{ type: String, default: 'N/A' },
    role: {
      type: String,
      enum: ['STUDENT', 'ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'],
      required: true,
    },
    organization:{ type: String, default: 'N/A' },
    bio:         { type: String, default: '' },
    description: { type: String, default: '' },
    xAccount:    { type: String, default: '' },
    linkedIn:    { type: String, default: '' },
    profileImage: { type: String, default: '' },
    interests:    [{ type: String }],
    savedEvents:      [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
    registeredEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }],
    resetPasswordToken:   String,
    resetPasswordExpires: Date,
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual field for fullName
UserSchema.virtual('fullName').get(function () {
  return `${this.firstName || ''} ${this.lastName || ''}`.trim();
});

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

UserSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', UserSchema);

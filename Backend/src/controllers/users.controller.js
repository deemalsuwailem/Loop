const User  = require('../models/User');
const Event = require('../models/Event');
const Organizer = require('../models/Organizer');

// GET /api/users/me
exports.getMe = async (req, res) => {
  try {
    const userObj = await User.findById(req.user._id)
      .populate('savedEvents')
      .populate('registeredEvents')
      .lean();

    if (userObj.role === 'ORGANIZER' || userObj.role === 'EXTERNAL_ORGANIZER') {
      const organizer = await Organizer.findOne({ userId: req.user._id }).lean();
      if (organizer) {
        userObj.organizerId = organizer.legacyId || organizer._id.toString();
        userObj.organizerProfile = organizer;
      }
    }

    res.json({ success: true, data: userObj });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/me
exports.updateMe = async (req, res) => {
  try {
    const allowed = ['firstName', 'lastName', 'displayName', 'organization', 'bio', 'description', 'xAccount', 'linkedIn', 'interests', 'profileImage'];
    const updates = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });



    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/users/me/change-password
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Current password and new password are required' });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ success: false, message: 'Invalid current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/me/registered-events
exports.getRegisteredEvents = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('registeredEvents');
    res.json({ success: true, data: user.registeredEvents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/me/saved-events
exports.getSavedEvents = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedEvents');
    res.json({ success: true, data: user.savedEvents });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/users/admin/all  (ADMIN)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').lean();
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

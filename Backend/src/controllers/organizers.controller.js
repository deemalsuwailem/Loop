const Organizer = require('../models/Organizer');
const Event      = require('../models/Event');
const User       = require('../models/User');

// GET /api/organizers
exports.getOrganizers = async (req, res) => {
  try {
    const organizers = await Organizer.find().lean();
    res.json({ success: true, count: organizers.length, data: organizers });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/organizers/:id
exports.getOrganizer = async (req, res) => {
  try {
    const organizer = await Organizer.findById(req.params.id).lean();
    if (!organizer) return res.status(404).json({ success: false, message: 'Organizer not found' });
    res.json({ success: true, data: organizer });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/organizers/:id
exports.updateOrganizer = async (req, res) => {
  try {
    const organizer = await Organizer.findById(req.params.id);
    if (!organizer) return res.status(404).json({ success: false, message: 'Organizer not found' });
    if (String(organizer.userId) !== String(req.user._id) && req.user.role !== 'ADMIN')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const updated = await Organizer.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/organizers/:id/follow
exports.followOrganizer = async (req, res) => {
  try {
    const organizer = await Organizer.findById(req.params.id);
    if (!organizer) return res.status(404).json({ success: false, message: 'Organizer not found' });

    const following = organizer.followers.map(String).includes(String(req.user._id));
    if (following) {
      organizer.followers = organizer.followers.filter((id) => String(id) !== String(req.user._id));
      organizer.followersCount = Math.max(0, organizer.followersCount - 1);
    } else {
      organizer.followers.push(req.user._id);
      organizer.followersCount += 1;
    }
    await organizer.save();
    res.json({ success: true, following: !following });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/organizers/:id/events
exports.getOrganizerEvents = async (req, res) => {
  try {
    const organizer = await Organizer.findById(req.params.id);
    if (!organizer) return res.status(404).json({ success: false, message: 'Organizer not found' });

    const events = await Event.find({ organizer: organizer.userId }).lean();
    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

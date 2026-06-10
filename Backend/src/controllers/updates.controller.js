const Update = require('../models/Update');

// GET /api/updates
exports.getUpdates = async (req, res) => {
  try {
    const updates = await Update.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: updates.length, data: updates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/updates/organizer/:organizerId
exports.getUpdatesByOrganizer = async (req, res) => {
  try {
    const updates = await Update.find({ organizerId: req.params.organizerId })
      .sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: updates.length, data: updates });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/updates
exports.createUpdate = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) return res.status(400).json({ success: false, message: 'Content is required' });

    const update = await Update.create({
      organizerId:   req.user._id,
      organizerName: req.user.fullName,
      content,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    });
    res.status(201).json({ success: true, data: update });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/updates/:id
exports.updateUpdate = async (req, res) => {
  try {
    const update = await Update.findById(req.params.id);
    if (!update) return res.status(404).json({ success: false, message: 'Update not found' });
    if (String(update.organizerId) !== String(req.user._id) && req.user.role !== 'ADMIN')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    update.content = req.body.content || update.content;
    await update.save();
    res.json({ success: true, data: update });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/updates/:id
exports.deleteUpdate = async (req, res) => {
  try {
    const update = await Update.findById(req.params.id);
    if (!update) return res.status(404).json({ success: false, message: 'Update not found' });
    if (String(update.organizerId) !== String(req.user._id) && req.user.role !== 'ADMIN')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await update.deleteOne();
    res.json({ success: true, message: 'Update deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');
const Event     = require('../models/Event');
const User      = require('../models/User');
const Organizer = require('../models/Organizer');

// GET /api/admin/stats
router.get('/stats', protect, authorize('ADMIN'), async (req, res) => {
  try {
    const [totalEvents, pendingEvents, totalUsers, totalOrganizers, events] = await Promise.all([
      Event.countDocuments(),
      Event.countDocuments({ approvalStatus: 'Pending' }),
      User.countDocuments(),
      Organizer.countDocuments(),
      Event.find().select('capacity'),
    ]);
    const totalCapacity = events.reduce((sum, e) => sum + (e.capacity || 0), 0);
    res.json({
      success: true,
      data: { totalEvents, pendingEvents, totalUsers, totalOrganizers, totalCapacity },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

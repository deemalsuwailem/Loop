const Event = require('../models/Event');
const User  = require('../models/User');

// GET /api/events
exports.getEvents = async (req, res) => {
  try {
    const { category, search, sort } = req.query;
    const jwt = require('jsonwebtoken');

    // Default filter: Approved
    let filter = { approvalStatus: 'Approved' };

    // Try parsing JWT token if present in headers for personalized results
    let user;
    if (req.headers.authorization?.startsWith('Bearer')) {
      const token = req.headers.authorization.split(' ')[1];
      if (token) {
        try {
          const decoded = jwt.verify(token, process.env.JWT_SECRET);
          user = await User.findById(decoded.id);
        } catch (err) {}
      }
    }

    if (user) {
      if (user.role === 'ADMIN') {
        // Admins see everything
        filter = {};
      } else if (user.role === 'ORGANIZER' || user.role === 'EXTERNAL_ORGANIZER') {
        // Organizers see all Approved events PLUS their own (Pending, Rejected, Approved) events!
        filter = {
          $or: [
            { approvalStatus: 'Approved' },
            { organizer: user._id }
          ]
        };
      }
    }

    if (category) filter.category = category;
    if (search)   filter.title = { $regex: search, $options: 'i' };

    let q = Event.find(filter);
    q = sort === 'date' ? q.sort({ dateRaw: 1 }) : q.sort({ createdAt: -1 });
    const events = await q.lean();
    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/events/admin/all
exports.getAllEventsAdmin = async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/events/:id
exports.getEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id).lean();
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/events/category/:category
exports.getEventsByCategory = async (req, res) => {
  try {
    const events = await Event.find({ category: req.params.category, approvalStatus: 'Approved' })
      .sort({ createdAt: -1 }).lean();
    res.json({ success: true, count: events.length, data: events });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/events
exports.createEvent = async (req, res) => {
  try {
    // Generate dateRaw format YYYY-MM-DD from req.body.date if missing
    if (!req.body.dateRaw && req.body.date) {
      const parsedDate = new Date(req.body.date);
      if (!isNaN(parsedDate.getTime())) {
        const yyyy = parsedDate.getFullYear();
        const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
        const dd = String(parsedDate.getDate()).padStart(2, '0');
        req.body.dateRaw = `${yyyy}-${mm}-${dd}`;
      }
    }

    const initialStatus = req.user.role === 'ADMIN' ? 'Approved' : 'Pending';

    const event = await Event.create({
      ...req.body,
      organizer:    req.user._id,
      organizerName:req.user.fullName || req.user.displayName || 'CCSIT',
      registered:   0,
      approvalStatus: initialStatus,
    });
    res.status(201).json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/events/:id
exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer?.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    // Safeguard the organizer field from CastError validation bugs
    if (req.body.organizer && typeof req.body.organizer === 'string') {
      if (!/^[0-9a-fA-F]{24}$/.test(req.body.organizer)) {
        delete req.body.organizer;
      }
    }

    // Generate dateRaw format YYYY-MM-DD from req.body.date if missing
    if (!req.body.dateRaw && req.body.date) {
      const parsedDate = new Date(req.body.date);
      if (!isNaN(parsedDate.getTime())) {
        const yyyy = parsedDate.getFullYear();
        const mm = String(parsedDate.getMonth() + 1).padStart(2, '0');
        const dd = String(parsedDate.getDate()).padStart(2, '0');
        req.body.dateRaw = `${yyyy}-${mm}-${dd}`;
      }
    }

    const updated = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('Update event error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/events/:id
exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.organizer?.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /api/events/:id/status  (ADMIN)
exports.updateEventStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { approvalStatus: status, rejectionReason: rejectionReason || undefined },
      { new: true }
    );
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/events/:id/register
exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.registered >= event.capacity)
      return res.status(400).json({ success: false, message: 'Event is at full capacity' });

    const user = await User.findById(req.user._id);
    if (user.registeredEvents.map(String).includes(String(event._id)))
      return res.status(400).json({ success: false, message: 'Already registered for this event' });

    event.registered += 1;
    await event.save();
    user.registeredEvents.push(event._id);
    await user.save();

    res.json({ success: true, message: 'Registered successfully', data: event });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/events/:id/save
exports.toggleSaveEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    const user = await User.findById(req.user._id);
    const saved = user.savedEvents.map(String).includes(String(event._id));

    if (saved) {
      user.savedEvents = user.savedEvents.filter((id) => String(id) !== String(event._id));
    } else {
      user.savedEvents.push(event._id);
    }
    await user.save();
    res.json({ success: true, saved: !saved, message: saved ? 'Event unsaved' : 'Event saved' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/events/:id/fund
exports.fundEvent = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0)
      return res.status(400).json({ success: false, message: 'Invalid amount' });

    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    event.fundingReceived = (event.fundingReceived || 0) + Number(amount);
    await event.save();
    res.json({ success: true, message: 'Contribution recorded', data: { fundingReceived: event.fundingReceived, fundingGoal: event.fundingGoal } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const router  = require('express').Router();
const ctrl    = require('../controllers/events.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/',                   ctrl.getEvents);
router.get('/admin/all',          protect, authorize('ADMIN'), ctrl.getAllEventsAdmin);
router.get('/category/:category', ctrl.getEventsByCategory);
router.get('/:id',                ctrl.getEvent);

router.post('/',                  protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.createEvent);
router.put('/:id',                protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.updateEvent);
router.delete('/:id',             protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.deleteEvent);

router.patch('/:id/status',       protect, authorize('ADMIN'), ctrl.updateEventStatus);
router.post('/:id/register',      protect, authorize('STUDENT'), ctrl.registerForEvent);
router.post('/:id/save',          protect, ctrl.toggleSaveEvent);
router.post('/:id/fund',          protect, ctrl.fundEvent);

module.exports = router;

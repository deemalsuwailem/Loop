const router = require('express').Router();
const ctrl   = require('../controllers/organizers.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/',           ctrl.getOrganizers);
router.get('/:id',        ctrl.getOrganizer);
router.get('/:id/events', ctrl.getOrganizerEvents);

router.put('/:id',          protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.updateOrganizer);
router.post('/:id/follow',  protect, authorize('STUDENT'), ctrl.followOrganizer);

module.exports = router;

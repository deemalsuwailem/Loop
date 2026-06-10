const router = require('express').Router();
const ctrl   = require('../controllers/updates.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/',                          protect, ctrl.getUpdates);
router.get('/organizer/:organizerId',    ctrl.getUpdatesByOrganizer);
router.post('/',                         protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.createUpdate);
router.put('/:id',                       protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.updateUpdate);
router.delete('/:id',                    protect, authorize('ORGANIZER', 'EXTERNAL_ORGANIZER', 'ADMIN'), ctrl.deleteUpdate);

module.exports = router;

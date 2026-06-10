const router = require('express').Router();
const ctrl   = require('../controllers/users.controller');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.get('/me',                    protect, ctrl.getMe);
router.put('/me',                    protect, ctrl.updateMe);
router.put('/me/change-password',   protect, ctrl.changePassword);
router.get('/me/registered-events',  protect, ctrl.getRegisteredEvents);
router.get('/me/saved-events',       protect, ctrl.getSavedEvents);
router.get('/admin/all',             protect, authorize('ADMIN'), ctrl.getAllUsers);

module.exports = router;

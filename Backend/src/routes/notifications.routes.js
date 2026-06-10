const router = require('express').Router();
const ctrl   = require('../controllers/notifications.controller');
const { protect } = require('../middleware/auth');

router.get('/',                   protect, ctrl.getNotifications);
router.patch('/mark-all-read',    protect, ctrl.markAllRead);
router.patch('/:id/read',         protect, ctrl.markRead);

module.exports = router;

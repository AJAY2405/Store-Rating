const router = require('express').Router();
const c = require('../controllers/ownerController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/error');

router.use(authenticate, authorize('owner'));

router.get('/dashboard', asyncHandler(c.dashboard));

module.exports = router;

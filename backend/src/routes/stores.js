const router = require('express').Router();
const c = require('../controllers/storeController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler, validate } = require('../middleware/error');
const { ratingSchema } = require('../validators');

router.use(authenticate, authorize('user'));

router.get('/', asyncHandler(c.listStores));
router.put('/:id/rating', validate(ratingSchema), asyncHandler(c.submitRating));

module.exports = router;

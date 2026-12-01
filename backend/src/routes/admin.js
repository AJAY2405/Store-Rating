const router = require('express').Router();
const c = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { asyncHandler, validate } = require('../middleware/error');
const { createUserSchema, createStoreSchema } = require('../validators');

router.use(authenticate, authorize('admin'));

router.get('/dashboard', asyncHandler(c.dashboard));
router.get('/users', asyncHandler(c.listUsers));
router.get('/users/:id', asyncHandler(c.getUser));
router.post('/users', validate(createUserSchema), asyncHandler(c.createUser));
router.get('/owners', asyncHandler(c.listAvailableOwners));
router.get('/stores', asyncHandler(c.listStores));
router.post('/stores', validate(createStoreSchema), asyncHandler(c.createStore));

module.exports = router;

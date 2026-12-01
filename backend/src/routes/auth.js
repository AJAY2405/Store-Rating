const router = require('express').Router();
const c = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler, validate } = require('../middleware/error');
const { signupSchema, loginSchema, changePasswordSchema } = require('../validators');

router.post('/signup', validate(signupSchema), asyncHandler(c.signup));
router.post('/login', validate(loginSchema), asyncHandler(c.login));
router.get('/me', authenticate, asyncHandler(c.me));
router.put('/password', authenticate, validate(changePasswordSchema), asyncHandler(c.changePassword));

module.exports = router;

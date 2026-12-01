const router = require('express').Router();
const c = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.post('/register', c.register);
router.post('/login', c.login);
router.route('/profile').get(protect, c.getProfile).put(protect, c.updateProfile);

module.exports = router;

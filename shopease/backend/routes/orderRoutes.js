const router = require('express').Router();
const c = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', c.createOrder);
router.get('/my-orders', c.myOrders);
router.get('/:orderId', c.getOrder);
router.put('/:orderId/cancel', c.cancelOrder);

module.exports = router;

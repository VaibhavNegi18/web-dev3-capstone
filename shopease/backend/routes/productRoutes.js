const router = require('express').Router();
const c = require('../controllers/productController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', c.getProducts);
router.get('/:id', c.getProduct);
router.post('/', protect, authorize('admin'), c.createProduct);
router.put('/:id', protect, authorize('admin'), c.updateProduct);
router.delete('/:id', protect, authorize('admin'), c.deleteProduct);

module.exports = router;

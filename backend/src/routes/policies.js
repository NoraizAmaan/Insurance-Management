const express = require('express');
const router = express.Router();
const PolicyCtrl = require('../controllers/policyController');
const auth = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roles');

router.get('/', PolicyCtrl.list);
router.get('/:id', PolicyCtrl.get);

// admin-only create/update/delete
router.post('/', auth, requireRole('admin'), PolicyCtrl.create);
router.put('/:id', auth, requireRole('admin'), PolicyCtrl.update);
router.delete('/:id', auth, requireRole('admin'), PolicyCtrl.remove);

// purchase (customer)
router.post('/:id/purchase', auth, require('../middlewares/audit')('purchase_policy'), PolicyCtrl.purchase);

module.exports = router;

const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roles');
const claimCtrl = require('../controllers/claimController');

router.post('/', auth, claimCtrl.submit);
router.get('/', auth, claimCtrl.list);
router.get('/:id', auth, claimCtrl.get);
router.put('/:id/status', auth, requireRole('agent','admin'), claimCtrl.updateStatus);

module.exports = router;

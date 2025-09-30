const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roles');
const adminCtrl = require('../controllers/adminController');

router.get('/audit', auth, requireRole('admin'), adminCtrl.audit);
router.get('/summary', auth, requireRole('admin'), adminCtrl.summary);

module.exports = router;

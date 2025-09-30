const express = require('express');
const auth = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roles');
const agentCtrl = require('../controllers/agentController');
const router = express.Router();

router.get('/', auth, requireRole('admin'), agentCtrl.list);
router.post('/', auth, requireRole('admin'), agentCtrl.create);
router.put('/:id/assign', auth, requireRole('admin'), agentCtrl.assign);

module.exports = router;

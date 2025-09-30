const express = require('express');
const router = express.Router();

const auth = require('../middlewares/auth');
const policyCtrl = require('../controllers/policyController');

router.get('/policies', auth, policyCtrl.myPolicies);
router.put('/policies/:id/cancel', auth, policyCtrl.cancelPolicy);

module.exports = router;

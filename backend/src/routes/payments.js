const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const paymentCtrl = require('../controllers/paymentController');

router.post('/', auth, paymentCtrl.record);
router.get('/user', auth, paymentCtrl.forUser);

module.exports = router;

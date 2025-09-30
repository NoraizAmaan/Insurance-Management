const express = require('express');
const router = express.Router();

router.use('/auth', require('./auth'));
router.use('/policies', require('./policies'));
router.use('/user', require('./userPolicies'));
router.use('/claims', require('./claims'));
router.use('/payments', require('./payments'));
router.use('/agents', require('./agents'));
router.use('/admin', require('./admin'));

module.exports = router;

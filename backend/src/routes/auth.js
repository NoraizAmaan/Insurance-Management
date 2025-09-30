const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const authCtrl = require('../controllers/authController');

router.post('/register', [
  body('name').notEmpty(),
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('role').optional().isIn(['customer','agent'])
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  authCtrl.register(req, res);
});

router.post('/login', [
  body('email').isEmail(),
  body('password').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  authCtrl.login(req, res);
});

router.get('/me', require('../middlewares/auth'), (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;

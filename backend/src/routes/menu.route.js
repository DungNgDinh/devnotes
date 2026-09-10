const express = require('express');
const router = express.Router();
const { getMenu } = require('../controllers/menuItem.controller');

router.get('/', getMenu);

module.exports = router;

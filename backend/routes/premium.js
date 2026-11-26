const express = require('express');
const authmiddleware = require('../middleware/authentication');
const premiumController = require('../controllers/premium');

const router = express.Router();

router.get('/premium/getleaderboard', authmiddleware.authenticate, premiumController.getLeaderBoard);
router.post('/premium/report/data/:userId', authmiddleware.authenticate, premiumController.postData);

module.exports = router;
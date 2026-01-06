const express = require('express');
const portfolioController = require('../controllers/portfolioController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', auth, portfolioController.getUserPortfolio);
router.get('/watchlist', auth, portfolioController.getUserWatchlist);
router.post('/watchlist', auth, portfolioController.addToWatchlist);
router.delete('/watchlist/:movieId', auth, portfolioController.removeFromWatchlist);

module.exports = router;
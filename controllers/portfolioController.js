const Investment = require('../models/Investment');
const Watchlist = require('../models/Watchlist');

const portfolioController = {
  async getUserPortfolio(req, res) {
    try {
      const userId = req.user.userId;
      
      const investments = await Investment.findByUserId(userId);
      const totalValue = await Investment.getUserPortfolioValue(userId);
      const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
      
      res.json({
        investments,
        totalValue,
        totalInvested,
        profitLoss: totalValue - totalInvested
      });
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  async getUserWatchlist(req, res) {
    try {
      const userId = req.user.userId;
      const watchlist = await Watchlist.findByUserId(userId);
      res.json(watchlist);
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  async addToWatchlist(req, res) {
    try {
      const { movieId } = req.body;
      const userId = req.user.userId;
      
      const added = await Watchlist.add(userId, movieId);
      if (added) {
        res.status(201).json({ message: 'Movie added to watchlist' });
      } else {
        res.status(400).json({ message: 'Movie already in watchlist' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  },

  async removeFromWatchlist(req, res) {
    try {
      const { movieId } = req.params;
      const userId = req.user.userId;
      
      const removed = await Watchlist.remove(userId, movieId);
      if (removed) {
        res.json({ message: 'Movie removed from watchlist' });
      } else {
        res.status(404).json({ message: 'Movie not found in watchlist' });
      }
    } catch (error) {
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
};

module.exports = portfolioController;
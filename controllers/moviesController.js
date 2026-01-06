const Movie = require('../models/Movie');
const Investment = require('../models/Investment');
const Watchlist = require('../models/Watchlist');
const response = require('../utils/response');
const validation = require('../utils/validation');
const calculations = require('../utils/calculations');

const moviesController = {
  async getAllMovies(req, res) {
    try {
      const movies = await Movie.findAll();
      return response.success(res, movies, 'Movies retrieved successfully');
    } catch (error) {
      return response.error(res, 'Failed to retrieve movies', 500, error);
    }
  },

  async getMovieById(req, res) {
    try {
      const { id } = req.params;
      const movie = await Movie.findById(id);
      
      if (!movie) {
        return response.notFound(res, 'Movie not found');
      }

      const investments = await Investment.findByMovieId(id);
      const totalInvested = investments.reduce((sum, inv) => sum + inv.amount, 0);
      
      const movieData = {
        ...movie,
        totalInvested,
        investorCount: investments.length,
        fundingPercentage: calculations.calculateFundingPercentage(movie.currentFunding, movie.budget)
      };
      
      return response.success(res, movieData, 'Movie details retrieved successfully');
    } catch (error) {
      return response.error(res, 'Failed to retrieve movie details', 500, error);
    }
  },

  async investInMovie(req, res) {
    try {
      const { movieId, amount } = req.body;
      const userId = req.user.userId;
      
      const movie = await Movie.findById(movieId);
      if (!movie) {
        return response.notFound(res, 'Movie not found');
      }

      const investmentValidation = validation.validateInvestment(amount, movie.budget, movie.currentFunding);
      if (!investmentValidation.valid) {
        return response.badRequest(res, investmentValidation.error);
      }

      const sharePrice = calculations.calculateSharePrice(movie.budget);
      const shares = calculations.calculateShares(amount, sharePrice);

      const investmentId = await Investment.create({
        user_id: userId,
        movie_id: movieId,
        amount: parseFloat(amount),
        shares
      });

      return response.success(res, {
        investmentId,
        shares,
        amount: parseFloat(amount),
        sharePrice
      }, 'Investment successful', 201);
    } catch (error) {
      return response.error(res, 'Investment failed', 500, error);
    }
  }
};

module.exports = moviesController;
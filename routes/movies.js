const express = require('express');
const moviesController = require('../controllers/moviesController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/', moviesController.getAllMovies);
router.get('/:id', moviesController.getMovieById);
router.post('/invest', auth, moviesController.investInMovie);

module.exports = router;
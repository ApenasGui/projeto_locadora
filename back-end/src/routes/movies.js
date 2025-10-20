const express = require('express');
const router = express.Router();
const moviesController = require('../controllers/moviesControllers');
const { authenticateToken } = require('../../middleware/authMiddleware');

router.get('/', moviesController.getAllMovies);
router.get('/:id', moviesController.getMovieById);
router.post('/createMovie', moviesController.createMovie);

module.exports = router;
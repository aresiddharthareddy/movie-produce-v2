const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const app = express();

// TMDB API Configuration
const TMDB_API_KEY = '8265bd1679663a7ea12ac168da84d2e8'; // Free API key
const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());

// In-memory data
let users = [];
let investments = [];
let watchlist = [];
let transactions = [];

// Auth middleware
const auth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    const decoded = jwt.verify(token, 'secret');
    req.user = decoded;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

// Fetch trending movies from TMDB
const fetchTrendingMovies = async () => {
  try {
    const [trending, popular, upcoming] = await Promise.all([
      axios.get(`${TMDB_BASE_URL}/trending/movie/week?api_key=${TMDB_API_KEY}`),
      axios.get(`${TMDB_BASE_URL}/movie/popular?api_key=${TMDB_API_KEY}`),
      axios.get(`${TMDB_BASE_URL}/movie/upcoming?api_key=${TMDB_API_KEY}`)
    ]);

    const allMovies = [...trending.data.results, ...popular.data.results, ...upcoming.data.results];
    const uniqueMovies = allMovies.filter((movie, index, self) => 
      index === self.findIndex(m => m.id === movie.id)
    ).slice(0, 30);

    return uniqueMovies.map(movie => ({
      id: movie.id,
      title: movie.title,
      description: movie.overview,
      genre: 'Action', // Simplified for demo
      budget: Math.floor(Math.random() * 200000000) + 10000000, // Random budget 10M-200M
      currentFunding: Math.floor(Math.random() * 50000000), // Random current funding
      status: 'funding',
      posterUrl: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null,
      backdropUrl: movie.backdrop_path ? `${IMAGE_BASE_URL}${movie.backdrop_path}` : null,
      releaseDate: movie.release_date,
      rating: movie.vote_average,
      popularity: movie.popularity,
      trending: trending.data.results.some(t => t.id === movie.id)
    }));
  } catch (error) {
    console.error('Error fetching movies:', error);
    return [];
  }
};

let movies = [];

// Initialize movies on startup
fetchTrendingMovies().then(data => {
  movies = data;
  console.log(`Loaded ${movies.length} movies from TMDB`);
});

// Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = {
      id: users.length + 1,
      name,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };
    
    users.push(user);
    
    const token = jwt.sign({ userId: user.id, email }, 'secret', { expiresIn: '24h' });
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        token,
        user: { id: user.id, name, email }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user.id, email }, 'secret', { expiresIn: '24h' });
    
    res.json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/auth/me', auth, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  
  res.json({
    success: true,
    data: {
      user: { id: user.id, name: user.name, email: user.email }
    }
  });
});

// Movies Routes
app.get('/api/movies', (req, res) => {
  res.json({
    success: true,
    message: 'Movies retrieved successfully',
    data: movies
  });
});

app.get('/api/movies/trending', (req, res) => {
  const trendingMovies = movies.filter(m => m.trending).slice(0, 10);
  res.json({
    success: true,
    data: trendingMovies
  });
});

// Investment Routes
app.post('/api/portfolio/invest', auth, (req, res) => {
  try {
    const { movieId, amount } = req.body;
    const userId = req.user.userId;
    
    const movie = movies.find(m => m.id === parseInt(movieId));
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    if (amount < 100) {
      return res.status(400).json({ success: false, message: 'Minimum investment is $100' });
    }

    const investment = {
      id: investments.length + 1,
      user_id: userId,
      movie_id: parseInt(movieId),
      amount: parseInt(amount),
      shares: Math.floor(amount / 100),
      createdAt: new Date().toISOString(),
      currentValue: parseInt(amount) * (1 + Math.random() * 0.3) // Random growth 0-30%
    };
    
    investments.push(investment);
    
    // Add transaction
    transactions.push({
      id: transactions.length + 1,
      user_id: userId,
      type: 'investment',
      amount: parseInt(amount),
      movie_id: parseInt(movieId),
      createdAt: new Date().toISOString()
    });
    
    // Update movie funding
    movie.currentFunding += parseInt(amount);
    
    res.status(201).json({
      success: true,
      message: 'Investment successful',
      data: {
        investmentId: investment.id,
        shares: investment.shares,
        amount: parseInt(amount)
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Investment failed' });
  }
});

app.get('/api/portfolio', auth, (req, res) => {
  const userInvestments = investments.filter(inv => inv.user_id === req.user.userId);
  
  const portfolioData = userInvestments.map(inv => {
    const movie = movies.find(m => m.id === inv.movie_id);
    return {
      ...inv,
      movie
    };
  });
  
  res.json({
    success: true,
    message: 'Portfolio retrieved successfully',
    data: portfolioData
  });
});

// Watchlist Routes
app.post('/api/watchlist', auth, (req, res) => {
  const { movieId } = req.body;
  const userId = req.user.userId;
  
  const existing = watchlist.find(w => w.user_id === userId && w.movie_id === parseInt(movieId));
  if (existing) {
    return res.status(400).json({ success: false, message: 'Movie already in watchlist' });
  }
  
  watchlist.push({
    id: watchlist.length + 1,
    user_id: userId,
    movie_id: parseInt(movieId),
    createdAt: new Date().toISOString()
  });
  
  res.json({ success: true, message: 'Added to watchlist' });
});

app.get('/api/watchlist', auth, (req, res) => {
  const userWatchlist = watchlist.filter(w => w.user_id === req.user.userId);
  const watchlistData = userWatchlist.map(w => {
    const movie = movies.find(m => m.id === w.movie_id);
    return { ...w, movie };
  });
  
  res.json({
    success: true,
    data: watchlistData
  });
});

app.delete('/api/watchlist/:movieId', auth, (req, res) => {
  const movieId = parseInt(req.params.movieId);
  const userId = req.user.userId;
  
  const index = watchlist.findIndex(w => w.user_id === userId && w.movie_id === movieId);
  if (index > -1) {
    watchlist.splice(index, 1);
    res.json({ success: true, message: 'Removed from watchlist' });
  } else {
    res.status(404).json({ success: false, message: 'Not found in watchlist' });
  }
});

// Transactions Route
app.get('/api/transactions', auth, (req, res) => {
  const userTransactions = transactions.filter(t => t.user_id === req.user.userId);
  const transactionData = userTransactions.map(t => {
    const movie = movies.find(m => m.id === t.movie_id);
    return { ...t, movie };
  });
  
  res.json({
    success: true,
    data: transactionData
  });
});

// Analytics/Trends Route
app.get('/api/analytics/trends', (req, res) => {
  const marketData = {
    totalMarketValue: movies.reduce((sum, m) => sum + m.budget, 0),
    totalFunding: movies.reduce((sum, m) => sum + m.currentFunding, 0),
    activeInvestors: users.length,
    totalInvestments: investments.length,
    topGenres: ['Action', 'Drama', 'Comedy', 'Thriller', 'Sci-Fi'],
    monthlyGrowth: [12, 19, 3, 5, 2, 3, 20, 15, 8, 12, 25, 18]
  };
  
  res.json({
    success: true,
    data: marketData
  });
});

const PORT = 5003;

app.listen(PORT, () => {
  console.log(`🚀 Professional Movie Investment Platform API running on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:3000`);
});

module.exports = app;
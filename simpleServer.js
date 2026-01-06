const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(express.json());

// In-memory data store
let users = [];
let movies = [
  {
    id: 1,
    title: 'The Space Odyssey',
    description: 'An epic space adventure following humanity\'s journey to the stars.',
    genre: 'Sci-Fi',
    budget: 50000000,
    currentFunding: 15000000,
    status: 'funding',
    posterUrl: '/movie-posters/space-odyssey.jpg'
  },
  {
    id: 2,
    title: 'Mystery of the Lost City',
    description: 'An archaeological thriller about discovering an ancient civilization.',
    genre: 'Adventure',
    budget: 30000000,
    currentFunding: 8000000,
    status: 'funding',
    posterUrl: '/movie-posters/lost-city.jpg'
  },
  {
    id: 3,
    title: 'Love in Paris',
    description: 'A romantic comedy set in the beautiful streets of Paris.',
    genre: 'Romance',
    budget: 15000000,
    currentFunding: 12000000,
    status: 'funding',
    posterUrl: '/movie-posters/love-paris.jpg'
  }
];
let investments = [];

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

// Routes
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
      password: hashedPassword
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

app.get('/api/movies', (req, res) => {
  res.json({
    success: true,
    message: 'Movies retrieved successfully',
    data: movies
  });
});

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
      createdAt: new Date().toISOString()
    };
    
    investments.push(investment);
    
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
      movie,
      currentValue: inv.amount * 1.1 // Mock 10% growth
    };
  });
  
  res.json({
    success: true,
    message: 'Portfolio retrieved successfully',
    data: portfolioData
  });
});

const PORT = 5002;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API available at http://localhost:${PORT}`);
});

module.exports = app;
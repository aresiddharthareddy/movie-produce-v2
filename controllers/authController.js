const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const response = require('../utils/response');
const validation = require('../utils/validation');

const authController = {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      
      if (!validation.isValidEmail(email)) {
        return response.badRequest(res, 'Invalid email format');
      }
      
      if (!validation.isValidPassword(password)) {
        return response.badRequest(res, 'Password must be at least 6 characters');
      }
      
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return response.badRequest(res, 'User already exists');
      }

      const hashedPassword = await bcrypt.hash(password, 12);
      const userId = await User.create({
        name: validation.sanitizeString(name),
        email: email.toLowerCase(),
        password: hashedPassword
      });

      const token = jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: '7d' });
      
      return response.success(res, {
        token,
        user: { id: userId, name, email }
      }, 'User created successfully', 201);
    } catch (error) {
      return response.error(res, 'Registration failed', 500, error);
    }
  },

  async login(req, res) {
    try {
      const { email, password } = req.body;
      
      if (!validation.isValidEmail(email)) {
        return response.badRequest(res, 'Invalid email format');
      }
      
      const user = await User.findByEmail(email.toLowerCase());
      if (!user) {
        return response.unauthorized(res, 'Invalid credentials');
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return response.unauthorized(res, 'Invalid credentials');
      }

      const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' });
      
      return response.success(res, {
        token,
        user: { id: user.id, name: user.name, email: user.email }
      }, 'Login successful');
    } catch (error) {
      return response.error(res, 'Login failed', 500, error);
    }
  },

  async getProfile(req, res) {
    try {
      const user = await User.findById(req.user.userId);
      if (!user) {
        return response.notFound(res, 'User not found');
      }
      
      return response.success(res, {
        user: { id: user.id, name: user.name, email: user.email }
      }, 'Profile retrieved successfully');
    } catch (error) {
      return response.error(res, 'Failed to retrieve profile', 500, error);
    }
  }
};

module.exports = authController;
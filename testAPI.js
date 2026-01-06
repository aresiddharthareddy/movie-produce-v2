const axios = require('axios');

const testAPI = async () => {
  try {
    console.log('Testing API endpoints...');
    
    // Test movies endpoint
    console.log('\n1. Testing GET /api/movies');
    const moviesResponse = await axios.get('http://localhost:5002/api/movies');
    console.log('Movies response:', moviesResponse.data);
    
    // Test registration
    console.log('\n2. Testing POST /api/auth/register');
    const registerData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    };
    
    const registerResponse = await axios.post('http://localhost:5002/api/auth/register', registerData);
    console.log('Register response:', registerResponse.data);
    
  } catch (error) {
    console.error('API Error:', error.response?.data || error.message);
  }
};

testAPI();
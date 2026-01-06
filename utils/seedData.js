const db = require('../config/database');

const sampleMovies = [
  {
    title: 'The Space Odyssey',
    description: 'An epic space adventure following humanity\'s journey to the stars.',
    genre: 'Sci-Fi',
    budget: 50000000,
    currentFunding: 15000000,
    status: 'funding',
    posterUrl: '/movie-posters/space-odyssey.jpg'
  },
  {
    title: 'Mystery of the Lost City',
    description: 'An archaeological thriller about discovering an ancient civilization.',
    genre: 'Adventure',
    budget: 30000000,
    currentFunding: 8000000,
    status: 'funding',
    posterUrl: '/movie-posters/lost-city.jpg'
  },
  {
    title: 'Love in Paris',
    description: 'A romantic comedy set in the beautiful streets of Paris.',
    genre: 'Romance',
    budget: 15000000,
    currentFunding: 12000000,
    status: 'funding',
    posterUrl: '/movie-posters/love-paris.jpg'
  },
  {
    title: 'The Last Warrior',
    description: 'An action-packed story of a warrior\'s final battle.',
    genre: 'Action',
    budget: 75000000,
    currentFunding: 25000000,
    status: 'funding',
    posterUrl: '/movie-posters/last-warrior.jpg'
  },
  {
    title: 'Haunted Manor',
    description: 'A spine-chilling horror story set in an abandoned mansion.',
    genre: 'Horror',
    budget: 20000000,
    currentFunding: 5000000,
    status: 'funding',
    posterUrl: '/movie-posters/haunted-manor.jpg'
  }
];

async function seedMovies() {
  try {
    console.log('Seeding movies...');
    
    for (const movie of sampleMovies) {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO movies 
        (title, description, genre, budget, currentFunding, status, posterUrl, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
      `);
      
      stmt.run(
        movie.title,
        movie.description,
        movie.genre,
        movie.budget,
        movie.currentFunding,
        movie.status,
        movie.posterUrl
      );
    }
    
    console.log(`Successfully seeded ${sampleMovies.length} movies`);
    
    // Display all movies
    const movies = db.prepare('SELECT * FROM movies').all();
    console.log('Current movies in database:');
    if (movies && movies.length > 0) {
      movies.forEach(movie => {
        console.log(`- ${movie.title} (${movie.genre}) - $${movie.currentFunding.toLocaleString()}/$${movie.budget.toLocaleString()}`);
      });
    }
    
  } catch (error) {
    console.error('Error seeding movies:', error);
  }
}

// Run if called directly
if (require.main === module) {
  seedMovies();
}

module.exports = { seedMovies };
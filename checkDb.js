const db = require('./config/database');

console.log('Movies table schema:');
try {
  const moviesSchema = db.prepare("PRAGMA table_info(movies)").all();
  console.log(moviesSchema);
} catch (e) {
  console.log('Movies table does not exist');
}

console.log('\nUsers table schema:');
try {
  const usersSchema = db.prepare("PRAGMA table_info(users)").all();
  console.log(usersSchema);
} catch (e) {
  console.log('Users table does not exist');
}

console.log('\nAll tables:');
try {
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log(tables);
} catch (e) {
  console.log('Error getting tables:', e.message);
}
const db = require('../config/database');

class User {
  static async create(userData) {
    const { name, email, password } = userData;
    
    const stmt = db.prepare(`
      INSERT INTO users (name, email, password, createdAt, updatedAt)
      VALUES (?, ?, ?, datetime('now'), datetime('now'))
    `);
    
    const result = stmt.run(name, email, password);
    return result.lastInsertRowid;
  }

  static async findByEmail(email) {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
  }

  static async findById(id) {
    const stmt = db.prepare('SELECT id, name, email, createdAt FROM users WHERE id = ?');
    return stmt.get(id);
  }

  static async updateProfile(id, userData) {
    const { name, email } = userData;
    const stmt = db.prepare('UPDATE users SET name = ?, email = ?, updatedAt = datetime(\'now\') WHERE id = ?');
    return stmt.run(name, email, id);
  }
}

module.exports = User;

module.exports = User;
const db = require('../config/database');

class Watchlist {
  static async add(userId, movieId) {
    const query = `
      INSERT IGNORE INTO watchlist (user_id, movie_id, added_date)
      VALUES (?, ?, NOW())
    `;
    const [result] = await db.execute(query, [userId, movieId]);
    return result.affectedRows > 0;
  }

  static async remove(userId, movieId) {
    const query = 'DELETE FROM watchlist WHERE user_id = ? AND movie_id = ?';
    const [result] = await db.execute(query, [userId, movieId]);
    return result.affectedRows > 0;
  }

  static async findByUserId(userId) {
    const query = `
      SELECT w.*, m.title, m.poster_url, m.current_price, m.status, m.genre
      FROM watchlist w
      JOIN movies m ON w.movie_id = m.id
      WHERE w.user_id = ?
      ORDER BY w.added_date DESC
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows;
  }

  static async isInWatchlist(userId, movieId) {
    const query = 'SELECT 1 FROM watchlist WHERE user_id = ? AND movie_id = ?';
    const [rows] = await db.execute(query, [userId, movieId]);
    return rows.length > 0;
  }
}

module.exports = Watchlist;
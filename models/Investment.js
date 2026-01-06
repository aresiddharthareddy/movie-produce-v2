const db = require('../config/database');

class Investment {
  static async create(investmentData) {
    const { user_id, movie_id, amount, shares } = investmentData;
    const query = `
      INSERT INTO investments (user_id, movie_id, amount, shares, investment_date)
      VALUES (?, ?, ?, ?, NOW())
    `;
    const [result] = await db.execute(query, [user_id, movie_id, amount, shares]);
    return result.insertId;
  }

  static async findByUserId(userId) {
    const query = `
      SELECT i.*, m.title, m.poster_url, m.current_price, m.status
      FROM investments i
      JOIN movies m ON i.movie_id = m.id
      WHERE i.user_id = ?
      ORDER BY i.investment_date DESC
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows;
  }

  static async findByMovieId(movieId) {
    const query = `
      SELECT i.*, u.username
      FROM investments i
      JOIN users u ON i.user_id = u.id
      WHERE i.movie_id = ?
      ORDER BY i.investment_date DESC
    `;
    const [rows] = await db.execute(query, [movieId]);
    return rows;
  }

  static async getUserPortfolioValue(userId) {
    const query = `
      SELECT SUM(i.shares * m.current_price) as total_value
      FROM investments i
      JOIN movies m ON i.movie_id = m.id
      WHERE i.user_id = ?
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows[0]?.total_value || 0;
  }

  static async getUserInvestmentInMovie(userId, movieId) {
    const query = `
      SELECT SUM(shares) as total_shares, SUM(amount) as total_invested
      FROM investments
      WHERE user_id = ? AND movie_id = ?
    `;
    const [rows] = await db.execute(query, [userId]);
    return rows[0];
  }
}

module.exports = Investment;
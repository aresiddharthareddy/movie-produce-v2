const db = require('../config/database');

class Movie {
  static async findAll(filters = {}) {
    let query = 'SELECT * FROM movies WHERE 1=1';
    const params = [];

    if (filters.genre) {
      query += ' AND genre = ?';
      params.push(filters.genre);
    }

    if (filters.search) {
      query += ' AND (title LIKE ? OR director LIKE ? OR cast LIKE ?)';
      const searchTerm = `%${filters.search}%`;
      params.push(searchTerm, searchTerm, searchTerm);
    }

    if (filters.minPrice) {
      query += ' AND share_price >= ?';
      params.push(filters.minPrice);
    }

    if (filters.maxPrice) {
      query += ' AND share_price <= ?';
      params.push(filters.maxPrice);
    }

    if (filters.availability === 'available') {
      query += ' AND available_shares > 0';
    } else if (filters.availability === 'low_stock') {
      query += ' AND available_shares > 0 AND available_shares < (total_shares * 0.1)';
    }

    // Sorting
    if (filters.sortBy === 'price_asc') {
      query += ' ORDER BY share_price ASC';
    } else if (filters.sortBy === 'price_desc') {
      query += ' ORDER BY share_price DESC';
    } else if (filters.sortBy === 'title_asc') {
      query += ' ORDER BY title ASC';
    } else if (filters.sortBy === 'title_desc') {
      query += ' ORDER BY title DESC';
    } else {
      query += ' ORDER BY created_at DESC';
    }

    return new Promise((resolve, reject) => {
      db.all(query, params, (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  static async findById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM movies WHERE id = ?', [id], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  static async updateAvailableShares(id, newAvailableShares) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE movies SET available_shares = ? WHERE id = ?',
        [newAvailableShares, id],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ changes: this.changes });
          }
        }
      );
    });
  }

  static async updateSharePrice(id, newPrice) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE movies SET share_price = ? WHERE id = ?',
        [newPrice, id],
        function(err) {
          if (err) {
            reject(err);
          } else {
            resolve({ changes: this.changes });
          }
        }
      );
    });
  }

  static async getTrending(limit = 5) {
    return new Promise((resolve, reject) => {
      db.all(`
        SELECT m.*, COUNT(i.id) as investor_count, SUM(i.shares_count) as total_invested_shares
        FROM movies m
        LEFT JOIN investments i ON m.id = i.movie_id AND i.status = 'active'
        GROUP BY m.id
        ORDER BY investor_count DESC, total_invested_shares DESC
        LIMIT ?
      `, [limit], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows);
        }
      });
    });
  }

  static async getGenres() {
    return new Promise((resolve, reject) => {
      db.all('SELECT DISTINCT genre FROM movies ORDER BY genre', (err, rows) => {
        if (err) {
          reject(err);
        } else {
          resolve(rows.map(row => row.genre));
        }
      });
    });
  }

  static async create(movieData) {
    const {
      title, description, genre, director, cast, release_date,
      poster_url, budget, share_price, total_shares
    } = movieData;

    return new Promise((resolve, reject) => {
      const stmt = db.prepare(`
        INSERT INTO movies (
          title, description, genre, director, cast, release_date,
          poster_url, budget, share_price, total_shares, available_shares
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      stmt.run([
        title, description, genre, director, cast, release_date,
        poster_url, budget, share_price, total_shares, total_shares
      ], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve({ id: this.lastID, ...movieData, available_shares: total_shares });
        }
      });
      
      stmt.finalize();
    });
  }
}

module.exports = Movie;
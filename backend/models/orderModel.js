const db = require('./db');

const Order = {
  create: (orderData, callback) => {
    const sql = 'INSERT INTO orders SET ?';
    db.query(sql, orderData, callback);
  },
  upsert: (orderData, callback) => {
    const sql = `INSERT INTO orders (order_id, customer_id, total_amount, status)
                 VALUES (?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   customer_id = VALUES(customer_id),
                   total_amount = VALUES(total_amount),
                   status = VALUES(status),
                   updated_at = NOW()`;
    db.query(sql, [orderData.order_id, orderData.customer_id, orderData.total_amount, orderData.status || 'created'], callback);
  },
  findById: (orderId, callback) => {
    const sql = 'SELECT * FROM orders WHERE order_id = ?';
    db.query(sql, [orderId], callback);
  },
  updateStatus: (orderId, status, callback) => {
    const sql = 'UPDATE orders SET status = ?, updated_at = NOW() WHERE order_id = ?';
    db.query(sql, [status, orderId], callback);
  },
  findAll: (callback) => {
    const sql = 'SELECT * FROM orders ORDER BY created_at DESC';
    db.query(sql, callback);
  }
};

module.exports = Order;

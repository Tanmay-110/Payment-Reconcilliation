const db = require('./db');

const Payment = {
  create: (paymentData, callback) => {
    const sql = 'INSERT INTO payments SET ?';
    db.query(sql, paymentData, callback);
  },
  findByOrderId: (orderId, callback) => {
    const sql = 'SELECT * FROM payments WHERE order_id = ? ORDER BY payment_date DESC';
    db.query(sql, [orderId], callback);
  },
  findByGatewayId: (gatewayId, callback) => {
    const sql = 'SELECT * FROM payments WHERE gateway_id = ?';
    db.query(sql, [gatewayId], callback);
  },
  findAll: (callback) => {
    const sql = 'SELECT * FROM payments ORDER BY payment_date DESC';
    db.query(sql, callback);
  },
  updateStatus: (paymentId, status, callback) => {
    const sql = 'UPDATE payments SET status = ? WHERE payment_id = ?';
    db.query(sql, [status, paymentId], callback);
  },
  findById: (paymentId, callback) => {
    const sql = 'SELECT * FROM payments WHERE payment_id = ?';
    db.query(sql, [paymentId], callback);
  }
};

module.exports = Payment;

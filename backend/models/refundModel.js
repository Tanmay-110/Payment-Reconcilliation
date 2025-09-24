const db = require('./db');

const Refund = {
  create: (refundData, callback) => {
    const sql = 'INSERT INTO refunds SET ?';
    db.query(sql, refundData, callback);
  },
  updateStatus: (refundId, status, gatewayRefundId, callback) => {
    const sql = 'UPDATE refunds SET status = ?, gateway_refund_id = ?, refund_date = NOW() WHERE refund_id = ?';
    db.query(sql, [status, gatewayRefundId || null, refundId], callback);
  },
  findByPaymentId: (paymentId, callback) => {
    const sql = 'SELECT * FROM refunds WHERE payment_id = ? ORDER BY refund_id DESC';
    db.query(sql, [paymentId], callback);
  },
  findAll: (callback) => {
    const sql = 'SELECT * FROM refunds ORDER BY refund_id DESC LIMIT 200';
    db.query(sql, callback);
  }
};

module.exports = Refund;



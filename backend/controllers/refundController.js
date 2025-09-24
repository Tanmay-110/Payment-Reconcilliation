const Refund = require('../models/refundModel');
const AuditLog = require('../models/auditLogModel');

const listRefunds = (req, res) => {
  Refund.findAll((err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch refunds' });
    res.status(200).json(rows);
  });
};

const getRefundsByPayment = (req, res) => {
  Refund.findByPaymentId(req.params.paymentId, (err, rows) => {
    if (err) return res.status(500).json({ error: 'Failed to fetch refunds' });
    res.status(200).json(rows);
  });
};

const updateRefundStatus = (req, res) => {
  const refundId = req.params.refundId;
  const { status, gateway_refund_id } = req.body;
  if (!['pending','success','failed'].includes(status)) {
    return res.status(400).json({ error: 'Invalid refund status' });
  }
  Refund.updateStatus(refundId, status, gateway_refund_id, (err) => {
    if (err) return res.status(500).json({ error: 'Failed to update refund' });
    // optional: add audit entry without breaking flow
    try {
      AuditLog.create({ payment_id: null, action: 'refund_'+status, old_status: null, new_status: status, log_time: new Date() }, () => {});
    } catch (_) {}
    res.status(200).json({ message: 'Refund updated' });
  });
};

module.exports = { listRefunds, getRefundsByPayment, updateRefundStatus };



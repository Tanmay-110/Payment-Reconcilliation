const express = require('express');
const {
  getPaymentsByOrderId,
  getAllOrders,
  getAllPayments,
  getAuditLogs,
  getOrderById,
  createOrder,
  manualReconcilePayment,
  getPaymentStats
} = require('../controllers/paymentController');
const apiKeyAuth = require('../middleware/apiKeyAuth');

const router = express.Router();
const { listRefunds, getRefundsByPayment, updateRefundStatus } = require('../controllers/refundController');

// Public API (key-protected) to create orders for external clients
router.post('/public/orders', apiKeyAuth, createOrder);

// Admin/Platform routes
router.get('/orders/all', getAllOrders);
router.get('/orders/:orderId', getOrderById);
router.post('/orders', createOrder);

// Payment routes
router.get('/payments/all', getAllPayments);
router.get('/:orderId', getPaymentsByOrderId);
router.post('/reconcile/:paymentId', manualReconcilePayment);

// Audit and stats routes
router.get('/audit-logs/all', getAuditLogs);
router.get('/stats/overview', getPaymentStats);

// Refund routes
router.get('/refunds', listRefunds);
router.get('/refunds/payment/:paymentId', getRefundsByPayment);
router.patch('/refunds/:refundId', updateRefundStatus);

module.exports = router;

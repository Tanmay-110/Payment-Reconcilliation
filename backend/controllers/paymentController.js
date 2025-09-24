const Payment = require('../models/paymentModel');
const Order = require('../models/orderModel');
const AuditLog = require('../models/auditLogModel');
const { reconcilePayment } = require('../services/paymentService');

const getPaymentsByOrderId = (req, res) => {
  const orderId = req.params.orderId;

  Payment.findByOrderId(orderId, (err, results) => {
    if (err) {
      console.error('Error fetching payments: ', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.status(200).json(results);
  });
};

const getAllOrders = (req, res) => {
  Order.findAll((err, results) => {
    if (err) {
      console.error('Error fetching orders: ', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.status(200).json(results);
  });
};

const getAllPayments = (req, res) => {
  Payment.findAll((err, results) => {
    if (err) {
      console.error('Error fetching payments: ', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.status(200).json(results);
  });
};

const getAuditLogs = (req, res) => {
  AuditLog.findAll((err, results) => {
    if (err) {
      console.error('Error fetching audit logs: ', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.status(200).json(results);
  });
};

const getOrderById = (req, res) => {
  const orderId = req.params.orderId;
  
  Order.findById(orderId, (err, results) => {
    if (err) {
      console.error('Error fetching order: ', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Order not found' });
    }
    
    res.status(200).json(results[0]);
  });
};

const createOrder = (req, res) => {
  const { order_id, customer_id, total_amount } = req.body;
  
  if (!order_id || !customer_id || !total_amount) {
    return res.status(400).json({ 
      error: 'Missing required fields: order_id, customer_id, total_amount' 
    });
  }
  
  const orderData = {
    order_id,
    customer_id,
    total_amount,
    status: 'created'
  };
  
  Order.create(orderData, (err, result) => {
    if (err) {
      console.error('Error creating order: ', err);
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Order ID already exists' });
      }
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    res.status(201).json({ 
      message: 'Order created successfully',
      order_id: order_id
    });
  });
};

const manualReconcilePayment = (req, res) => {
  const paymentId = req.params.paymentId;
  
  if (!paymentId || isNaN(paymentId)) {
    return res.status(400).json({ error: 'Invalid payment ID' });
  }
  
  reconcilePayment(parseInt(paymentId), (err, result) => {
    if (err) {
      console.error('Error reconciling payment: ', err);
      return res.status(500).json({ 
        error: 'Payment reconciliation failed',
        details: err.message 
      });
    }
    
    res.status(200).json(result);
  });
};

const getPaymentStats = (req, res) => {
  const db = require('../models/db');
  
  const statsQuery = `
    SELECT 
      COUNT(*) as total_orders,
      SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) as paid_orders,
      SUM(CASE WHEN status = 'payment_failed' THEN 1 ELSE 0 END) as failed_orders,
      SUM(CASE WHEN status = 'partially_paid' THEN 1 ELSE 0 END) as partial_orders,
      SUM(CASE WHEN status = 'created' THEN 1 ELSE 0 END) as pending_orders
    FROM orders
  `;
  
  db.query(statsQuery, (err, results) => {
    if (err) {
      console.error('Error fetching stats: ', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    
    res.status(200).json(results[0]);
  });
};

module.exports = {
  getPaymentsByOrderId,
  getAllOrders,
  getAllPayments,
  getAuditLogs,
  getOrderById,
  createOrder,
  manualReconcilePayment,
  getPaymentStats
};

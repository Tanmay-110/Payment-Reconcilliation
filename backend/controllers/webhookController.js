const Payment = require('../models/paymentModel');
const Order = require('../models/orderModel');
const { verifyWebhookSignature, processWebhookWithRetry } = require('../services/paymentService');

const handleWebhook = (req, res) => {
  const webhookData = req.body;

  // Verify signature (simplified for demo - in production, verify webhook signature from payment gateway)
  const signature = req.headers['x-payment-signature'];
  const secret = process.env.WEBHOOK_SECRET || 'your-webhook-secret-key';
  
  if (!signature) {
    return res.status(401).json({ error: 'Unauthorized: Missing signature' });
  }

  // For demo purposes, we'll accept any signature that starts with 'sig_'
  // In production, implement proper signature verification
  if (!signature.startsWith('sig_') && !signature.includes('simulated')) {
    return res.status(401).json({ error: 'Unauthorized: Invalid signature' });
  }

  // Validate required fields
  if (!webhookData.order_id || !webhookData.amount || !webhookData.status || !webhookData.gateway_id) {
    return res.status(400).json({ 
      error: 'Missing required fields: order_id, amount, status, gateway_id' 
    });
  }

  // Validate status values
  const validStatuses = ['success', 'failed', 'partial', 'pending'];
  if (!validStatuses.includes(webhookData.status)) {
    return res.status(400).json({ 
      error: 'Invalid status. Must be one of: success, failed, partial, pending' 
    });
  }

  // Validate and normalize amount (accept numeric strings)
  const amountNum = Number(webhookData.amount);
  if (!Number.isFinite(amountNum) || amountNum <= 0) {
    return res.status(400).json({ error: 'Amount must be a number > 0' });
  }

  console.log(`Processing webhook for order: ${webhookData.order_id}, gateway: ${webhookData.gateway_id}`);

  // Ensure order exists ONLY if explicit order_total is provided (never default total to amount)
  if (Number.isFinite(Number(webhookData.order_total)) && Number(webhookData.order_total) > 0) {
    const order = {
      order_id: webhookData.order_id,
      customer_id: webhookData.customer_id || 'unknown',
      total_amount: Number(webhookData.order_total),
      status: 'created'
    };
    Order.upsert(order, (e) => {
      if (e) console.warn('Order upsert before payment failed (non-blocking):', e.message);
    });
  }

  // Process webhook with retry mechanism
  // Ensure normalized amount is used downstream
  webhookData.amount = amountNum;

  processWebhookWithRetry(webhookData, 3, (err, result) => {
    if (err) {
      console.error('Error processing webhook: ', err);
      return res.status(500).json({ 
        error: 'Webhook processing failed',
        details: err.message 
      });
    }

    console.log(`Webhook processed successfully: ${JSON.stringify(result)}`);
    res.status(200).json(result);
  });
};

const getWebhookStatus = (req, res) => {
  res.status(200).json({ 
    status: 'active',
    message: 'Webhook endpoint is ready to receive payments',
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  handleWebhook,
  getWebhookStatus
};

// New: Order creation webhook
const handleOrderWebhook = (req, res) => {
  const signature = req.headers['x-payment-signature'];
  if (!signature) {
    return res.status(401).json({ error: 'Unauthorized: Missing signature' });
  }
  const data = req.body;
  if (!data.order_id || !data.customer_id || !data.total_amount) {
    return res.status(400).json({ error: 'Missing fields: order_id, customer_id, total_amount' });
  }
  const order = {
    order_id: data.order_id,
    customer_id: data.customer_id,
    total_amount: data.total_amount,
    status: data.status || 'created'
  };
  Order.upsert(order, (err) => {
    if (err) {
      console.error('Order upsert failed:', err);
      return res.status(500).json({ error: 'Order processing failed' });
    }
    return res.status(200).json({ message: 'Order processed' });
  });
};

module.exports.handleOrderWebhook = handleOrderWebhook;

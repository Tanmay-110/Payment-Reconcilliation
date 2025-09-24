const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

const webhookRoutes = require('./routes/webhookRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(bodyParser.json({ limit: '10mb' }));
app.use(bodyParser.urlencoded({ extended: true }));

// Rate limit webhooks and admin reads
const webhookLimiter = rateLimit({ windowMs: 60 * 1000, max: 60 });
app.use('/webhook', webhookLimiter);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/webhook', webhookRoutes);
app.use('/payments', paymentRoutes);

// Simple public API docs
app.get('/public/docs', (req, res) => {
  res.status(200).json({
    name: 'Payment Reconciliation Public API',
    version: '1.0.0',
    endpoints: {
      createOrder: {
        method: 'POST',
        path: '/payments/public/orders',
        headers: { 'x-api-key': 'YOUR_PUBLIC_API_KEY' },
        body: { order_id: 'string', customer_id: 'string', total_amount: 'number' }
      }
    }
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'Payment Reconciliation Engine'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({ 
    message: 'Payment Reconciliation Engine API',
    version: '1.0.0',
    endpoints: {
      webhook: '/webhook/payment',
      orders: '/payments/orders/all',
      payments: '/payments/payments/all',
      audit: '/payments/audit-logs/all',
      stats: '/payments/stats/overview'
    }
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message,
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

module.exports = app;

const express = require('express');
const { handleWebhook, getWebhookStatus, handleOrderWebhook } = require('../controllers/webhookController');

const router = express.Router();

// Health check for webhook endpoint
router.get('/status', getWebhookStatus);

// Main webhook endpoint for payment notifications
router.post('/payment', handleWebhook);

// Order creation/update webhook
router.post('/order', handleOrderWebhook);

module.exports = router;

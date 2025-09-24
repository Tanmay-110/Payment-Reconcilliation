const app = require('./app');
const port = process.env.PORT || 3003;

// Graceful shutdown handling
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  process.exit(0);
});

app.listen(port, () => {
  console.log(`🚀 Payment Reconciliation Engine server is running on port ${port}`);
  console.log(`📊 Dashboard: http://localhost:3000`);
  console.log(`🔗 API: http://localhost:${port}`);
  console.log(`📡 Webhook: http://localhost:${port}/webhook/payment`);
});

# Payment Reconciliation Engine

A comprehensive full-stack application that ensures payments received from external payment gateways (like Razorpay or Stripe) are correctly matched to internal orders. The system handles duplicate webhooks, partial payments, and provides detailed audit logs for every payment update.

## 🚀 Features

- **Webhook Processing**: Secure webhook handling with signature verification
- **Payment Reconciliation**: Automatic matching of payments to orders with ACID compliance
- **Idempotency**: Handles duplicate webhook calls gracefully
- **Audit Logging**: Complete audit trail for all payment updates
- **Real-time Dashboard**: React-based dashboard with live updates
- **Transaction Safety**: Database transactions with rollback on errors
- **Retry Mechanism**: Automatic retry for failed webhook processing
- **Testing Suite**: Comprehensive test cases and sample data

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   Database      │
│   (React)       │◄──►│   (Node.js)     │◄──►│   (MySQL)       │
│                 │    │                 │    │                 │
│ - Dashboard     │    │ - Webhook API   │    │ - Orders        │
│ - Webhook Sim   │    │ - Payment API   │    │ - Payments      │
│ - Real-time UI  │    │ - Reconciliation│    │ - Audit Logs    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Database**: MySQL with stored procedures and triggers
- **Frontend**: React.js with modern UI components
- **Testing**: Custom test suite with sample webhooks

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn package manager

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Navigate to the project directory
cd payment-reconciliation-engine

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

```bash
# Start MySQL service
sudo systemctl start mysql

# Create database and tables
mysql -u root -p < database/init.sql

# Insert sample data
mysql -u root -p < database/sample_data.sql
```

### 3. Environment Configuration

Create a `.env` file in the backend directory:

```bash
cd backend
cp .env.example .env
```

Edit the `.env` file with your database credentials:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=payment_reconciliation
PORT=3001
WEBHOOK_SECRET=your-webhook-secret-key
```

### 4. Start the Application

```bash
# Terminal 1: Start backend server
cd backend
npm run dev

# Terminal 2: Start frontend server
cd frontend
npm start
```

### 5. Access the Application

- **Frontend Dashboard**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Webhook Endpoint**: http://localhost:3001/webhook/payment

## 📊 Database Schema

### Tables

1. **orders**: Stores order information
   - `order_id` (PK): Unique order identifier
   - `customer_id`: Customer identifier
   - `total_amount`: Order total amount
   - `status`: Order status (created, paid, payment_failed, partially_paid, refunded)
   - `created_at`, `updated_at`: Timestamps

2. **payments**: Stores payment information
   - `payment_id` (PK): Auto-increment payment ID
   - `order_id` (FK): Reference to orders table
   - `amount`: Payment amount
   - `status`: Payment status (pending, success, failed, partial, refunded)
   - `payment_date`: Payment timestamp
   - `gateway_id`: Unique gateway transaction ID

3. **payment_audit_log**: Audit trail for all payment changes
   - `log_id` (PK): Auto-increment log ID
   - `payment_id` (FK): Reference to payments table
   - `action`: Action performed (create, update, reconcile)
   - `old_status`, `new_status`: Status changes
   - `log_time`: Timestamp of the action

4. **refunds**: Optional refund tracking
   - `refund_id` (PK): Auto-increment refund ID
   - `payment_id` (FK): Reference to payments table
   - `amount`: Refund amount
   - `status`: Refund status
   - `refund_date`: Refund timestamp

### Stored Procedures

- **sp_reconcile_payment**: Handles payment reconciliation with transaction safety

### Triggers

- **payment_update_trigger**: Automatically logs payment status updates
- **payment_insert_trigger**: Automatically logs new payment creation

## 🔌 API Endpoints

### Webhook Endpoints

- `POST /webhook/payment` - Process payment webhooks
- `GET /webhook/status` - Check webhook endpoint health

### Payment Endpoints

- `GET /payments/orders/all` - Get all orders
- `GET /payments/orders/:orderId` - Get specific order
- `POST /payments/orders` - Create new order
- `GET /payments/payments/all` - Get all payments
- `GET /payments/:orderId` - Get payments for specific order
- `POST /payments/reconcile/:paymentId` - Manually reconcile payment

### Admin Endpoints

- `GET /payments/audit-logs/all` - Get all audit logs
- `GET /payments/stats/overview` - Get payment statistics
- `GET /health` - Health check

## 📡 Webhook Format

### Request Format

```json
{
  "order_id": "ORD001",
  "amount": 100.00,
  "status": "success",
  "gateway_id": "GATEWAY_001"
}
```

### Headers

```
Content-Type: application/json
x-payment-signature: your-signature-here
```

### Response Format

```json
{
  "message": "Webhook processed successfully",
  "paymentId": 123,
  "reconciliation": {
    "orderId": "ORD001",
    "oldStatus": "created",
    "newStatus": "paid"
  }
}
```

## 🧪 Testing

### Run Automated Tests

```bash
cd backend
npm test
```

### Manual Testing with cURL

```bash
# Test successful payment
curl -X POST http://localhost:3001/webhook/payment \
  -H 'Content-Type: application/json' \
  -H 'x-payment-signature: simulated-signature' \
  -d '{
    "order_id": "ORD001",
    "amount": 100.00,
    "status": "success",
    "gateway_id": "GATEWAY_001"
  }'

# Test failed payment
curl -X POST http://localhost:3001/webhook/payment \
  -H 'Content-Type: application/json' \
  -H 'x-payment-signature: simulated-signature' \
  -d '{
    "order_id": "ORD002",
    "amount": 250.50,
    "status": "failed",
    "gateway_id": "GATEWAY_002"
  }'
```

### Frontend Testing

1. Open the dashboard at http://localhost:3000
2. Navigate to the "Simulate Webhook" tab
3. Fill in the form with test data
4. Submit to test webhook processing
5. Check other tabs to see the results

## 🔒 Security Features

- **Signature Verification**: Webhook signature validation (configurable)
- **Input Validation**: Comprehensive validation of webhook data
- **SQL Injection Protection**: Parameterized queries
- **Transaction Safety**: ACID compliance with rollback on errors
- **Idempotency**: Duplicate webhook handling

## 📈 Monitoring and Logging

- **Real-time Dashboard**: Live updates every 10 seconds
- **Audit Trail**: Complete history of all payment changes
- **Error Logging**: Detailed error messages and stack traces
- **Performance Metrics**: Response times and success rates

## 🚨 Error Handling

The system handles various error scenarios:

- **Invalid Webhook Data**: Returns 400 with validation errors
- **Duplicate Webhooks**: Returns 200 with "already processed" message
- **Database Errors**: Automatic rollback and retry mechanism
- **Network Issues**: Retry with exponential backoff
- **Invalid Signatures**: Returns 401 Unauthorized

## 🔧 Configuration

### Environment Variables

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=payment_reconciliation

# Server Configuration
PORT=3001

# Security
WEBHOOK_SECRET=your-webhook-secret-key
```

### Frontend Configuration

The frontend automatically connects to the backend API. To change the API URL:

```bash
# In frontend directory
echo "REACT_APP_API_URL=http://your-api-url:3001" > .env
```

## 📝 Sample Data

The system comes with sample data including:

- 5 sample orders with different statuses
- 4 sample payments with various outcomes
- Sample audit logs showing the reconciliation process
- 1 sample refund record

## 🎯 Use Cases

1. **E-commerce Platforms**: Process payments from multiple gateways
2. **SaaS Applications**: Handle subscription payments
3. **Marketplace Platforms**: Reconcile seller payments
4. **Financial Services**: Payment processing and reconciliation
5. **API Integrations**: Webhook-based payment notifications

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:

1. Check the documentation above
2. Review the test cases in `backend/test/`
3. Check the sample webhooks in `backend/test/sample_webhooks.json`
4. Open an issue in the repository

## 🔄 Version History

- **v1.0.0**: Initial release with full payment reconciliation functionality
  - Webhook processing with signature verification
  - Payment reconciliation with ACID compliance
  - React dashboard with real-time updates
  - Comprehensive audit logging
  - Testing suite and sample data

---
//TANMAY MAHALE//

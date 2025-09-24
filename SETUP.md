# Payment Reconciliation Engine - Setup Guide

This guide will walk you through setting up the Payment Reconciliation Engine from scratch.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **MySQL** (v5.7 or higher) - [Download here](https://dev.mysql.com/downloads/)
- **Git** (optional) - [Download here](https://git-scm.com/)

## 🚀 Step-by-Step Setup

### Step 1: Database Setup

1. **Start MySQL Service**
   ```bash
   # On Ubuntu/Debian
   sudo systemctl start mysql
   sudo systemctl enable mysql
   
   # On macOS (with Homebrew)
   brew services start mysql
   
   # On Windows
   # Start MySQL from Services or MySQL Workbench
   ```

2. **Create Database and User**
   ```bash
   # Login to MySQL
   mysql -u root -p
   
   # Create database
   CREATE DATABASE payment_reconciliation;
   
   # Create user (optional, for security)
   CREATE USER 'payment_user'@'localhost' IDENTIFIED BY 'secure_password';
   GRANT ALL PRIVILEGES ON payment_reconciliation.* TO 'payment_user'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;
   ```

3. **Initialize Database Schema**
   ```bash
   # Run the initialization script
   mysql -u root -p < database/init.sql
   
   # Or if you created a specific user
   mysql -u payment_user -p < database/init.sql
   ```

4. **Load Sample Data**
   ```bash
   # Load sample data
   mysql -u root -p < database/sample_data.sql
   
   # Or with specific user
   mysql -u payment_user -p < database/sample_data.sql
   ```

### Step 2: Backend Setup

1. **Navigate to Backend Directory**
   ```bash
   cd backend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment**
   ```bash
   # Create environment file
   touch .env
   
   # Edit the file with your preferred editor
   nano .env
   ```

4. **Add Environment Variables**
   ```env
   # Database Configuration
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=payment_reconciliation
   
   # Server Configuration
   PORT=3001
   
   # Security
   WEBHOOK_SECRET=your-webhook-secret-key-change-this
   ```

5. **Test Database Connection**
   ```bash
   # Start the backend server
   npm run dev
   
   # You should see:
   # Connected to MySQL database
   # 🚀 Payment Reconciliation Engine server is running on port 3001
   ```

### Step 3: Frontend Setup

1. **Navigate to Frontend Directory**
   ```bash
   cd ../frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Frontend Server**
   ```bash
   npm start
   
   # The React app will open in your browser at http://localhost:3000
   ```

### Step 4: Verify Installation

1. **Check Backend Health**
   ```bash
   curl http://localhost:3001/health
   
   # Expected response:
   # {"status":"healthy","timestamp":"...","service":"Payment Reconciliation Engine"}
   ```

2. **Check Frontend**
   - Open http://localhost:3000 in your browser
   - You should see the Payment Reconciliation Dashboard
   - Check that all tabs are working (Orders, Payments, Audit Logs, Simulate Webhook)

3. **Test Webhook Processing**
   - Go to the "Simulate Webhook" tab
   - Fill in the form with test data:
     - Order ID: `ORD001`
     - Amount: `100.00`
     - Status: `success`
     - Gateway ID: `GATEWAY_TEST_001`
   - Click "Send Webhook"
   - Check other tabs to see the results

## 🧪 Running Tests

### Automated Tests
```bash
cd backend
npm test
```

### Manual API Testing
```bash
# Test webhook endpoint
curl -X POST http://localhost:3001/webhook/payment \
  -H 'Content-Type: application/json' \
  -H 'x-payment-signature: simulated-signature' \
  -d '{
    "order_id": "ORD001",
    "amount": 100.00,
    "status": "success",
    "gateway_id": "GATEWAY_001"
  }'

# Test orders endpoint
curl http://localhost:3001/payments/orders/all

# Test payments endpoint
curl http://localhost:3001/payments/payments/all

# Test audit logs
curl http://localhost:3001/payments/audit-logs/all
```

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Error**
   ```
   Error: connect ECONNREFUSED 127.0.0.1:3306
   ```
   **Solution**: Ensure MySQL is running and check your database credentials in `.env`

2. **Port Already in Use**
   ```
   Error: listen EADDRINUSE :::3001
   ```
   **Solution**: Change the PORT in `.env` or kill the process using port 3001

3. **Frontend Can't Connect to Backend**
   ```
   Failed to load data: Network Error
   ```
   **Solution**: Ensure backend is running on port 3001 and check CORS settings

4. **Permission Denied for Database**
   ```
   Error: Access denied for user 'root'@'localhost'
   ```
   **Solution**: Check MySQL user permissions or use correct credentials

### Database Issues

1. **Reset Database**
   ```bash
   # Drop and recreate database
   mysql -u root -p -e "DROP DATABASE IF EXISTS payment_reconciliation;"
   mysql -u root -p < database/init.sql
   mysql -u root -p < database/sample_data.sql
   ```

2. **Check Database Status**
   ```bash
   # Check if MySQL is running
   sudo systemctl status mysql
   
   # Check database exists
   mysql -u root -p -e "SHOW DATABASES;"
   
   # Check tables
   mysql -u root -p -e "USE payment_reconciliation; SHOW TABLES;"
   ```

### Logs and Debugging

1. **Backend Logs**
   - Check console output when running `npm run dev`
   - Look for connection messages and error logs

2. **Frontend Logs**
   - Open browser developer tools (F12)
   - Check Console tab for JavaScript errors
   - Check Network tab for API call failures

3. **Database Logs**
   ```bash
   # Check MySQL error log
   sudo tail -f /var/log/mysql/error.log
   
   # Or on macOS
   tail -f /usr/local/var/mysql/*.err
   ```

## 🔒 Security Considerations

1. **Change Default Passwords**
   - Update MySQL root password
   - Change webhook secret in `.env`
   - Use strong, unique passwords

2. **Database Security**
   - Create dedicated database user
   - Limit user permissions
   - Enable SSL for production

3. **API Security**
   - Implement proper webhook signature verification
   - Use HTTPS in production
   - Add rate limiting

## 📊 Production Deployment

### Environment Setup
```env
# Production environment variables
NODE_ENV=production
DB_HOST=your-production-db-host
DB_USER=your-production-db-user
DB_PASSWORD=your-secure-password
DB_NAME=payment_reconciliation
PORT=3001
WEBHOOK_SECRET=your-production-webhook-secret
```

### Build for Production
```bash
# Build frontend
cd frontend
npm run build

# The build files will be in the 'build' directory
# Serve these files with a web server like nginx or Apache
```

### Process Management
```bash
# Use PM2 for process management
npm install -g pm2

# Start backend with PM2
cd backend
pm2 start server.js --name "payment-reconciliation"

# Monitor processes
pm2 status
pm2 logs payment-reconciliation
```

## 📞 Support

If you encounter issues not covered in this guide:

1. Check the main README.md for additional information
2. Review the test files in `backend/test/` for usage examples
3. Check the sample webhooks in `backend/test/sample_webhooks.json`
4. Open an issue in the repository with:
   - Your operating system
   - Node.js and MySQL versions
   - Error messages and logs
   - Steps to reproduce the issue

---

**Happy coding! 🚀**

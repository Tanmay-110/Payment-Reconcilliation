const axios = require('axios');

const API_BASE_URL = 'http://localhost:3001';

// Test webhook data
const testWebhooks = [
  {
    name: 'Successful Payment',
    data: {
      order_id: 'ORD001',
      amount: 100.00,
      status: 'success',
      gateway_id: 'GATEWAY_TEST_001'
    }
  },
  {
    name: 'Failed Payment',
    data: {
      order_id: 'ORD002',
      amount: 250.50,
      status: 'failed',
      gateway_id: 'GATEWAY_TEST_002'
    }
  },
  {
    name: 'Partial Payment',
    data: {
      order_id: 'ORD003',
      amount: 125.25,
      status: 'partial',
      gateway_id: 'GATEWAY_TEST_003'
    }
  },
  {
    name: 'Duplicate Webhook (should be idempotent)',
    data: {
      order_id: 'ORD001',
      amount: 100.00,
      status: 'success',
      gateway_id: 'GATEWAY_TEST_001'
    }
  }
];

async function testWebhook(webhook) {
  try {
    console.log(`\n🧪 Testing: ${webhook.name}`);
    console.log('Data:', JSON.stringify(webhook.data, null, 2));
    
    const response = await axios.post(`${API_BASE_URL}/webhook/payment`, webhook.data, {
      headers: {
        'x-payment-signature': 'test-signature-' + Date.now()
      }
    });
    
    console.log('✅ Success:', response.data);
    return { success: true, data: response.data };
  } catch (error) {
    console.log('❌ Error:', error.response?.data || error.message);
    return { success: false, error: error.response?.data || error.message };
  }
}

async function testAPIEndpoints() {
  try {
    console.log('\n🔍 Testing API Endpoints...');
    
    // Test health endpoint
    const healthResponse = await axios.get(`${API_BASE_URL}/health`);
    console.log('✅ Health Check:', healthResponse.data);
    
    // Test orders endpoint
    const ordersResponse = await axios.get(`${API_BASE_URL}/payments/orders/all`);
    console.log('✅ Orders:', ordersResponse.data.length, 'orders found');
    
    // Test payments endpoint
    const paymentsResponse = await axios.get(`${API_BASE_URL}/payments/payments/all`);
    console.log('✅ Payments:', paymentsResponse.data.length, 'payments found');
    
    // Test audit logs endpoint
    const auditResponse = await axios.get(`${API_BASE_URL}/payments/audit-logs/all`);
    console.log('✅ Audit Logs:', auditResponse.data.length, 'logs found');
    
    // Test stats endpoint
    const statsResponse = await axios.get(`${API_BASE_URL}/payments/stats/overview`);
    console.log('✅ Stats:', statsResponse.data);
    
  } catch (error) {
    console.log('❌ API Test Error:', error.response?.data || error.message);
  }
}

async function runTests() {
  console.log('🚀 Starting Payment Reconciliation Engine Tests...');
  
  // Test API endpoints first
  await testAPIEndpoints();
  
  // Test webhooks
  console.log('\n📡 Testing Webhooks...');
  const results = [];
  
  for (const webhook of testWebhooks) {
    const result = await testWebhook(webhook);
    results.push({ ...webhook, result });
    
    // Wait a bit between requests
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  // Summary
  console.log('\n📊 Test Summary:');
  const successful = results.filter(r => r.result.success).length;
  const failed = results.filter(r => !r.result.success).length;
  
  console.log(`✅ Successful: ${successful}`);
  console.log(`❌ Failed: ${failed}`);
  
  if (failed > 0) {
    console.log('\nFailed tests:');
    results.filter(r => !r.result.success).forEach(r => {
      console.log(`- ${r.name}: ${r.result.error}`);
    });
  }
  
  console.log('\n🎉 Tests completed!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runTests().catch(console.error);
}

module.exports = { testWebhook, testAPIEndpoints, runTests };

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RefreshCw, CreditCard, FileText, Activity, Send } from 'lucide-react';
import './index.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function App() {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [refunds, setRefunds] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Webhook form state
  const [webhookForm, setWebhookForm] = useState({
    order_id: '',
    amount: '',
    status: 'success',
    gateway_id: ''
  });

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 10000); // Auto-refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  // no dark theme – keep clean light UI

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [ordersRes, paymentsRes, auditRes, statsRes, refundsRes] = await Promise.all([
        axios.get(`${API_BASE_URL}/payments/orders/all`),
        axios.get(`${API_BASE_URL}/payments/payments/all`),
        axios.get(`${API_BASE_URL}/payments/audit-logs/all`),
        axios.get(`${API_BASE_URL}/payments/stats/overview`),
        axios.get(`${API_BASE_URL}/payments/refunds`)
      ]);

      setOrders(ordersRes.data);
      setPayments(paymentsRes.data);
      setAuditLogs(auditRes.data);
      setStats(statsRes.data);
      setRefunds(refundsRes.data);
    } catch (err) {
      setError('Failed to load data: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleWebhookSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const response = await axios.post(`${API_BASE_URL}/webhook/payment`, webhookForm, {
        headers: {
          'x-payment-signature': 'simulated-signature-' + Date.now()
        }
      });

      setSuccess('Webhook sent successfully: ' + JSON.stringify(response.data));
      setWebhookForm({
        order_id: '',
        amount: '',
        status: 'success',
        gateway_id: ''
      });
      
      // Refresh data after successful webhook
      setTimeout(loadData, 1000);
    } catch (err) {
      setError('Webhook failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setWebhookForm({
      ...webhookForm,
      [e.target.name]: e.target.value
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const getStatusClass = (status) => {
    return `status ${status.toLowerCase().replace('_', '-')}`;
  };

  const updateRefundStatus = async (refundId, status) => {
    try {
      setError(null);
      await axios.patch(`${API_BASE_URL}/payments/refunds/${refundId}`, { status });
      setSuccess(`Refund #${refundId} marked ${status}`);
      loadData();
    } catch (err) {
      setError('Failed to update refund: ' + (err.response?.data?.error || err.message));
    }
  };

  const tabs = [
    { id: 'orders', label: 'Orders', icon: FileText },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'audit', label: 'Audit Logs', icon: Activity },
    { id: 'refunds', label: 'Refunds', icon: CreditCard },
    { id: 'webhook', label: 'Simulate Webhook', icon: Send }
  ];

  return (
    <div className="container">
      <header className="header">
        <h1>Payment Reconciliation Dashboard</h1>
        <p>Monitor and manage payment processing with real-time updates</p>
        <div className="toolbar" style={{marginTop: '1rem'}}>
          <div style={{color:'#fff', opacity:.9}}>Auto-refresh every 10s</div>
          <div className="toolbar-right">
            <button className="btn" onClick={loadData}>
              <RefreshCw size={16} style={{marginRight: 8}} /> Refresh
            </button>
          </div>
        </div>
      </header>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <h3>{stats.total_orders || 0}</h3>
          <p>Total Orders</p>
        </div>
        <div className="stat-card">
          <h3>{stats.paid_orders || 0}</h3>
          <p>Paid Orders</p>
        </div>
        <div className="stat-card">
          <h3>{stats.failed_orders || 0}</h3>
          <p>Failed Orders</p>
        </div>
        <div className="stat-card">
          <h3>{stats.partial_orders || 0}</h3>
          <p>Partial Orders</p>
        </div>
        <div className="stat-card">
          <h3>{stats.pending_orders || 0}</h3>
          <p>Pending Orders</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={20} style={{ marginRight: '8px' }} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="alert alert-error">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success">
          {success}
        </div>
      )}

      {/* Tab Content */}
      <div className="tab-content">
        {loading && <div className="loading">Loading...</div>}

        {/* Orders Tab */}
        {activeTab === 'orders' && !loading && (
          <div>
            <h2>Orders</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer ID</th>
                    <th>Total Amount</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Updated At</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.order_id}>
                      <td>{order.order_id}</td>
                      <td>{order.customer_id}</td>
                      <td>${order.total_amount}</td>
                      <td>
                        <span className={`badge ${getStatusClass(order.status)}`}>
                          <span className="badge-dot" />
                          {order.status}
                        </span>
                      </td>
                      <td>{formatDate(order.created_at)}</td>
                      <td>{formatDate(order.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === 'payments' && !loading && (
          <div>
            <h2>Payments</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Payment ID</th>
                    <th>Order ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment Date</th>
                    <th>Gateway ID</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map(payment => (
                    <tr key={payment.payment_id}>
                      <td>{payment.payment_id}</td>
                      <td>{payment.order_id}</td>
                      <td>${payment.amount}</td>
                      <td>
                        <span className={`badge ${getStatusClass(payment.status)}`}>
                          <span className="badge-dot" />
                          {payment.status}
                        </span>
                      </td>
                      <td>{formatDate(payment.payment_date)}</td>
                      <td>{payment.gateway_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Audit Logs Tab */}
        {activeTab === 'audit' && !loading && (
          <div>
            <h2>Audit Logs</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Log ID</th>
                    <th>Payment ID</th>
                    <th>Action</th>
                    <th>Old Status</th>
                    <th>New Status</th>
                    <th>Log Time</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLogs.map(log => (
                    <tr key={log.log_id}>
                      <td>{log.log_id}</td>
                      <td>{log.payment_id}</td>
                      <td>
                        <span className={`badge ${getStatusClass(log.action)}`}>
                          <span className="badge-dot" />
                          {log.action}
                        </span>
                      </td>
                      <td>{log.old_status || 'N/A'}</td>
                      <td>{log.new_status}</td>
                      <td>{formatDate(log.log_time)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Webhook Simulation Tab */}
        {activeTab === 'webhook' && (
          <div>
            <h2>Simulate Payment Webhook</h2>
            <form onSubmit={handleWebhookSubmit}>
              <div className="form-group">
                <label htmlFor="order_id">Order ID:</label>
                <input
                  type="text"
                  id="order_id"
                  name="order_id"
                  value={webhookForm.order_id}
                  onChange={handleInputChange}
                  placeholder="e.g., ORD001"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="amount">Amount:</label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={webhookForm.amount}
                  onChange={handleInputChange}
                  step="0.01"
                  min="0.01"
                  placeholder="e.g., 100.00"
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="status">Status:</label>
                <select
                  id="status"
                  name="status"
                  value={webhookForm.status}
                  onChange={handleInputChange}
                  required
                >
                  <option value="success">Success</option>
                  <option value="failed">Failed</option>
                  <option value="partial">Partial</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="gateway_id">Gateway ID:</label>
                <input
                  type="text"
                  id="gateway_id"
                  name="gateway_id"
                  value={webhookForm.gateway_id}
                  onChange={handleInputChange}
                  placeholder="e.g., GATEWAY001"
                  required
                />
              </div>
              <button type="submit" className="btn" disabled={loading}>
                {loading ? 'Sending...' : 'Send Webhook'}
              </button>
            </form>
          </div>
        )}

        {/* Refunds Tab */}
        {activeTab === 'refunds' && !loading && (
          <div>
            <h2>Refunds</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Refund ID</th>
                    <th>Payment ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Reason</th>
                    <th>Gateway Refund ID</th>
                    <th>Refund Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {refunds.length === 0 && (
                    <tr><td colSpan="7"><div className="empty">No refunds yet</div></td></tr>
                  )}
                  {refunds.map(ref => (
                    <tr key={ref.refund_id}>
                      <td>{ref.refund_id}</td>
                      <td>{ref.payment_id}</td>
                      <td>${ref.amount}</td>
                      <td>
                        <span className={`badge ${getStatusClass(ref.status)}`}>
                          <span className="badge-dot" />
                          {ref.status}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${getStatusClass(ref.reason || 'info')}`}>
                          <span className="badge-dot" />
                          {ref.reason || '—'}
                        </span>
                      </td>
                      <td>{ref.gateway_refund_id || '—'}</td>
                      <td>{ref.refund_date ? formatDate(ref.refund_date) : '—'}</td>
                      <td>
                        <div style={{display:'flex', gap:8}}>
                          <button className="btn" onClick={() => updateRefundStatus(ref.refund_id, 'success')}>Mark Success</button>
                          <button className="btn btn-secondary" onClick={() => updateRefundStatus(ref.refund_id, 'failed')}>Mark Failed</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Refresh Button */}
      <button className="refresh-btn" onClick={loadData} title="Refresh Data">
        <RefreshCw size={24} />
      </button>
    </div>
  );
}

export default App;

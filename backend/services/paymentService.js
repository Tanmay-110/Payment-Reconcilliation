const db = require('../models/db');
const Order = require('../models/orderModel');
const Payment = require('../models/paymentModel');
const AuditLog = require('../models/auditLogModel');

const reconcilePayment = (paymentId, callback) => {
  // Support both pool and single connection
  const getConn = (cb) => {
    if (typeof db.getConnection === 'function') {
      return db.getConnection(cb);
    }
    // Single connection mode: reuse db
    return cb(null, db);
  };

  getConn((err, connection) => {
    if (err) return callback(err, null);

    connection.beginTransaction((err) => {
      if (err) {
        if (connection.release) connection.release();
        return callback(err, null);
      }

      // Get payment details with lock
      const getPaymentQuery = 'SELECT * FROM payments WHERE payment_id = ? FOR UPDATE';
      connection.query(getPaymentQuery, [paymentId], (err, paymentResults) => {
        if (err) {
          return connection.rollback(() => {
            if (connection.release) connection.release();
            callback(err, null);
          });
        }

        if (paymentResults.length === 0) {
          return connection.rollback(() => {
            if (connection.release) connection.release();
            callback(new Error('Payment not found'), null);
          });
        }

        const payment = paymentResults[0];
        const orderId = payment.order_id;

        // Get order details with lock
        const getOrderQuery = 'SELECT * FROM orders WHERE order_id = ? FOR UPDATE';
        connection.query(getOrderQuery, [orderId], (err, orderResults) => {
          if (err) {
            return connection.rollback(() => {
              if (connection.release) connection.release();
              callback(err, null);
            });
          }

          if (orderResults.length === 0) {
            return connection.rollback(() => {
              connection.release();
              callback(new Error('Order not found'), null);
            });
          }

          const order = orderResults[0];
          let newOrderStatus = order.status;

          // Compute cumulative paid amount and detect overpayment
          const sumPaidQuery = "SELECT COALESCE(SUM(amount), 0) AS paid_sum FROM payments WHERE order_id = ? AND status IN ('success','partial')";
          connection.query(sumPaidQuery, [orderId], (err, sumRows) => {
            if (err) {
              return connection.rollback(() => {
                if (connection.release) connection.release();
                callback(err, null);
              });
            }

            const orderTotal = Number(order.total_amount);
            const latestAmount = Number(payment.amount);
            const paidSum = Number(sumRows[0].paid_sum || 0); // includes latest success/partial
            let refundToCreate = 0;

            // Strict, real-life rules:
            // - Underpay (success with amount < total) is invalid → refund latestAmount, keep order not paid
            // - Overpay → refund difference (paidSum - total)
            // - Failed with amount>0 → refund that amount

            const prevPaidSum = paidSum - (payment.status === 'success' ? latestAmount : 0);

            if (payment.status === 'success') {
              if (paidSum > orderTotal) {
                refundToCreate += (paidSum - orderTotal);
                newOrderStatus = 'paid';
              } else if (paidSum < orderTotal) {
                // Treat as invalid underpayment → refund the latestAmount and mark this payment as refunded
                refundToCreate += latestAmount;
                // flip the payment status to refunded so it no longer counts in future sums
                connection.query('UPDATE payments SET status = ? WHERE payment_id = ?', ['refunded', paymentId], () => {});
                newOrderStatus = prevPaidSum >= orderTotal ? 'paid' : 'created';
              } else {
                newOrderStatus = 'paid';
              }
            }

            if (payment.status === 'failed' && latestAmount > 0) {
              refundToCreate += latestAmount;
              newOrderStatus = prevPaidSum >= orderTotal ? 'paid' : 'created';
            }

            if (payment.status !== 'success' && payment.status !== 'failed') {
              newOrderStatus = prevPaidSum >= orderTotal ? 'paid' : 'created';
            }

            // Update order status
          const updateOrderQuery = 'UPDATE orders SET status = ?, updated_at = NOW() WHERE order_id = ?';
          connection.query(updateOrderQuery, [newOrderStatus, orderId], (err) => {
            if (err) {
              return connection.rollback(() => {
                if (connection.release) connection.release();
                callback(err, null);
              });
            }

            // Create audit log
            const auditLog = {
              payment_id: paymentId,
              action: 'reconcile',
              old_status: order.status,
              new_status: newOrderStatus,
              log_time: new Date()
            };

            connection.query('INSERT INTO payment_audit_log SET ?', auditLog, (err) => {
              if (err) {
                return connection.rollback(() => {
                  if (connection.release) connection.release();
                  callback(err, null);
                });
              }

              const finalize = () => {
                connection.commit((err) => {
                  if (err) {
                    return connection.rollback(() => {
                      if (connection.release) connection.release();
                      callback(err, null);
                    });
                  }
                  if (connection.release) connection.release();
                  callback(null, {
                    message: 'Payment reconciled successfully',
                    orderId: orderId,
                    oldStatus: order.status,
                    newStatus: newOrderStatus,
                    refundInitiated: refundToCreate > 0 ? refundToCreate : 0
                  });
                });
              };

              if (refundToCreate > 0) {
                const refundRow = {
                  payment_id: paymentId,
                  amount: refundToCreate,
                  status: 'pending',
                  reason: (function(){
                    if (payment.status === 'failed') return 'failed_capture';
                    if (payment.status === 'success' && (paidSum > orderTotal)) return 'overpay';
                    return 'underpay';
                  })(),
                  refund_date: new Date(),
                  gateway_refund_id: null
                };

                connection.query('INSERT INTO refunds SET ?', refundRow, (err) => {
                  if (err) {
                    return connection.rollback(() => {
                      if (connection.release) connection.release();
                      callback(err, null);
                    });
                  }

                  const refundAudit = {
                    payment_id: paymentId,
                    action: 'refund_initiated',
                    old_status: payment.status,
                    new_status: payment.status,
                    log_time: new Date()
                  };

                  connection.query('INSERT INTO payment_audit_log SET ?', refundAudit, (err) => {
                    if (err) {
                      return connection.rollback(() => {
                        if (connection.release) connection.release();
                        callback(err, null);
                      });
                    }
                    finalize();
                  });
                });
              } else {
                finalize();
              }
            });
          });
          });
        });
      });
    });
  });
};

const verifyWebhookSignature = (payload, signature, secret) => {
  const crypto = require('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return crypto.timingSafeEqual(
    Buffer.from(signature, 'hex'),
    Buffer.from(expectedSignature, 'hex')
  );
};

const processWebhookWithRetry = (webhookData, maxRetries = 3, callback) => {
  let retryCount = 0;
  
  const attemptProcessing = () => {
    Payment.findByGatewayId(webhookData.gateway_id, (err, results) => {
      if (err) {
        if (retryCount < maxRetries) {
          retryCount++;
          console.log(`Retry attempt ${retryCount} for webhook processing`);
          setTimeout(attemptProcessing, 1000 * retryCount); // Exponential backoff
          return;
        }
        return callback(err, null);
      }

      if (results.length > 0) {
        // Duplicate found - idempotent response
        return callback(null, { message: 'Webhook already processed', paymentId: results[0].payment_id });
      }

      // Create new payment record
      const paymentData = {
        order_id: webhookData.order_id,
        amount: webhookData.amount,
        status: webhookData.status,
        payment_date: new Date(),
        gateway_id: webhookData.gateway_id
      };

      Payment.create(paymentData, (err, result) => {
        if (err) {
          if (retryCount < maxRetries) {
            retryCount++;
            console.log(`Retry attempt ${retryCount} for payment creation`);
            setTimeout(attemptProcessing, 1000 * retryCount);
            return;
          }
          return callback(err, null);
        }

        const paymentId = result.insertId;

        // Reconcile the payment
        reconcilePayment(paymentId, (err, reconcileResult) => {
          if (err) {
            if (retryCount < maxRetries) {
              retryCount++;
              console.log(`Retry attempt ${retryCount} for payment reconciliation`);
              setTimeout(attemptProcessing, 1000 * retryCount);
              return;
            }
            return callback(err, null);
          }

          callback(null, { 
            message: 'Webhook processed successfully', 
            paymentId: paymentId,
            reconciliation: reconcileResult
          });
        });
      });
    });
  };

  attemptProcessing();
};

module.exports = {
  reconcilePayment,
  verifyWebhookSignature,
  processWebhookWithRetry
};

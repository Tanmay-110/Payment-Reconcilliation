USE payment_reconciliation;

-- Insert sample orders
INSERT INTO orders (order_id, customer_id, total_amount, status) VALUES
('ORD001', 'CUST001', 100.00, 'created'),
('ORD002', 'CUST002', 250.50, 'created'),
('ORD003', 'CUST003', 75.25, 'created'),
('ORD004', 'CUST004', 500.00, 'created'),
('ORD005', 'CUST005', 150.75, 'created'),
('ORD006', 'CUST006', 299.99, 'created'),
('ORD007', 'CUST007', 89.00, 'created'),
('ORD008', 'CUST008', 1200.00, 'created'),
('ORD009', 'CUST009', 45.50, 'created'),
('ORD010', 'CUST010', 999.00, 'created'),
('ORD011', 'CUST011', 25.00, 'created'),
('ORD012', 'CUST012', 60.00, 'created'),
('ORD013', 'CUST013', 340.40, 'created'),
('ORD014', 'CUST014', 780.10, 'created'),
('ORD015', 'CUST015', 15.00, 'created');

-- Insert sample payments
INSERT INTO payments (order_id, amount, status, gateway_id) VALUES
('ORD001', 100.00, 'success', 'GATEWAY001'),
('ORD002', 125.25, 'partial', 'GATEWAY002'),
('ORD003', 75.25, 'failed', 'GATEWAY003'),
('ORD004', 500.00, 'success', 'GATEWAY004');

-- Insert sample audit logs
INSERT INTO payment_audit_log (payment_id, action, old_status, new_status) VALUES
(1, 'create', NULL, 'success'),
(2, 'create', NULL, 'partial'),
(3, 'create', NULL, 'failed'),
(4, 'create', NULL, 'success');

-- Insert sample refunds
INSERT INTO refunds (payment_id, amount, status, gateway_refund_id) VALUES
(1, 50.00, 'success', 'REFUND001');

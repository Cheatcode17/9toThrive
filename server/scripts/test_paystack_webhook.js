const http = require('http');
const crypto = require('crypto');

const PAYSTACK_WEBHOOK_SECRET = process.env.PAYSTACK_WEBHOOK_SECRET || 'test_secret';
const PORT = process.env.PORT || 4000;

const event = {
  event: 'charge.success',
  data: {
    id: 'ch_test_123',
    amount: 2500,
    currency: 'NGN',
    metadata: { orderId: 'test-external-order-1' },
  },
};

const body = JSON.stringify(event);
const signature = crypto.createHmac('sha512', PAYSTACK_WEBHOOK_SECRET).update(body).digest('hex');

const options = {
  hostname: 'localhost',
  port: PORT,
  path: '/api/paystack/webhook',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
    'x-paystack-signature': signature,
  },
};

const req = http.request(options, (res) => {
  let data = '';
  res.on('data', (chunk) => (data += chunk));
  res.on('end', () => {
    console.log('Response status:', res.statusCode);
    console.log('Response body:', data);
    process.exit(0);
  });
});

req.on('error', (err) => {
  console.error('Request error:', err.message);
  process.exit(1);
});

req.write(body);
req.end();

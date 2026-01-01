let transporter = null;
let nodemailer = null;
try {
  nodemailer = require('nodemailer');
  // Configure your email service here
  // For development, use a test service like Ethereal or Gmail with app password
  transporter = nodemailer.createTransport({
    // Example: Gmail
    // service: 'gmail',
    // auth: {
    //   user: process.env.EMAIL_USER,
    //   pass: process.env.EMAIL_PASSWORD,
    // },

    // Example: Ethereal (test service)
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER || 'ethereal_user@ethereal.email',
      pass: process.env.EMAIL_PASSWORD || 'ethereal_password',
    },
  });
} catch (e) {
  console.warn('nodemailer not installed — email functions will be no-op');
  transporter = null;
}

// Send order confirmation email
async function sendOrderConfirmation(orderData) {
  try {
    const { email, orderId, items, total, name } = orderData;
    
    if (!email) {
      console.log('No email provided for order confirmation');
      return { success: false, reason: 'No email' };
    }

    const itemsList = items
      .map(i => `<tr><td>${i.name}</td><td style="text-align:right;">×${i.quantity}</td><td style="text-align:right;">$${(i.price * i.quantity).toFixed(2)}</td></tr>`)
      .join('');

    const htmlContent = `
      <h2>Order Confirmation</h2>
      <p>Hi ${name || 'Customer'},</p>
      <p>Thank you for your purchase! Your order has been received and is being processed.</p>
      
      <h3>Order Details</h3>
      <p><strong>Order ID:</strong> ${orderId}</p>
      <p><strong>Order Date:</strong> ${new Date().toLocaleDateString()}</p>
      
      <h3>Items</h3>
      <table style="width:100%; border-collapse:collapse;">
        <thead>
          <tr style="border-bottom:2px solid #ddd;">
            <th style="text-align:left;padding:8px;">Product</th>
            <th style="text-align:right;padding:8px;">Qty</th>
            <th style="text-align:right;padding:8px;">Price</th>
          </tr>
        </thead>
        <tbody>
          ${itemsList}
        </tbody>
      </table>
      
      <h3>Order Total: $${Number(total).toFixed(2)}</h3>
      
      <p>We'll send you a tracking number once your order ships.</p>
      <p>Best regards,<br/>9 to Thrive Studio</p>
    `;

    if (!transporter) {
      console.log('Skipping sendOrderConfirmation — transporter not configured');
      return { success: false, reason: 'transporter not configured' };
    }
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@9tothrive.com',
      to: email,
      subject: `Order Confirmation - #${orderId}`,
      html: htmlContent,
    });

    console.log('Order confirmation email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send order confirmation email:', error);
    return { success: false, error: error.message };
  }
}

// Send shipping update email
async function sendShippingUpdate(orderData) {
  try {
    const { email, orderId, trackingNumber, name } = orderData;
    
    if (!email) {
      console.log('No email provided for shipping update');
      return { success: false, reason: 'No email' };
    }

    const htmlContent = `
      <h2>Your Order Has Shipped!</h2>
      <p>Hi ${name || 'Customer'},</p>
      <p>Great news! Your order #${orderId} has shipped and is on its way to you.</p>
      
      ${trackingNumber ? `
        <h3>Tracking Information</h3>
        <p><strong>Tracking Number:</strong> ${trackingNumber}</p>
        <p>You can track your shipment using the tracking number above.</p>
      ` : ''}
      
      <p>We appreciate your business!</p>
      <p>Best regards,<br/>9 to Thrive Studio</p>
    `;

    if (!transporter) {
      console.log('Skipping sendShippingUpdate — transporter not configured');
      return { success: false, reason: 'transporter not configured' };
    }
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@9tothrive.com',
      to: email,
      subject: `Your Order Has Shipped - #${orderId}`,
      html: htmlContent,
    });

    console.log('Shipping update email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send shipping update email:', error);
    return { success: false, error: error.message };
  }
}

// Send promotional email
async function sendPromoEmail(email, subject, htmlContent) {
  try {
    if (!email) return { success: false, reason: 'No email' };

    if (!transporter) {
      console.log('Skipping sendPromoEmail — transporter not configured');
      return { success: false, reason: 'transporter not configured' };
    }
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@9tothrive.com',
      to: email,
      subject,
      html: htmlContent,
    });

    console.log('Promo email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send promo email:', error);
    return { success: false, error: error.message };
  }
}

// Test email endpoint (development only)
async function testEmail(email) {
  try {
    if (!transporter) {
      console.log('Skipping testEmail — transporter not configured');
      return { success: false, reason: 'transporter not configured' };
    }
    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@9tothrive.com',
      to: email,
      subject: 'Test Email from 9 to Thrive',
      html: '<h2>Test Email</h2><p>This is a test email. If you received this, emails are working correctly!</p>',
    });

    console.log('Test email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send test email:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  sendOrderConfirmation,
  sendShippingUpdate,
  sendPromoEmail,
  testEmail,
  sendInventoryAlert,
};

// Send inventory alert email
async function sendInventoryAlert(alertData) {
  try {
    const { email, productName, alertType, severity, stock } = alertData;

    if (!email) {
      console.log('No email provided for inventory alert');
      return { success: false, reason: 'No email' };
    }

    const alertTitle = alertType === 'out_of_stock' ? 'Out of Stock Alert' : 
                       alertType === 'back_in_stock' ? 'Back in Stock' : 
                       'Low Stock Alert';

    const alertColor = severity === 'critical' ? '#d32f2f' : severity === 'warning' ? '#f57c00' : '#1976d2';
    
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${alertColor};">🚨 ${alertTitle}</h2>
        <p>Hi Administrator,</p>
        
        <p>An inventory alert has been triggered:</p>
        
        <div style="background-color: #f5f5f5; padding: 15px; border-left: 4px solid ${alertColor}; margin: 20px 0;">
          <p><strong>Product:</strong> ${productName}</p>
          ${stock !== undefined ? `<p><strong>Current Stock:</strong> ${stock} unit${stock !== 1 ? 's' : ''}</p>` : ''}
          <p><strong>Alert Type:</strong> <span style="color: ${alertColor}; font-weight: bold;">${alertTitle}</span></p>
          <p><strong>Severity:</strong> <span style="color: ${alertColor}; font-weight: bold;">${severity.toUpperCase()}</span></p>
          <p><strong>Timestamp:</strong> ${new Date().toLocaleString()}</p>
        </div>
        
        <p>Please review your inventory and take appropriate action to replenish stock if necessary.</p>
        
        <p>Login to the admin dashboard to manage inventory alerts.</p>
        
        <p>Best regards,<br/>9 to Thrive Studio - Inventory System</p>
      </div>
    `;

    if (!transporter) {
      console.log('Skipping sendInventoryAlert — transporter not configured');
      return { success: false, reason: 'transporter not configured' };
    }

    const result = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@9tothrive.com',
      to: email,
      subject: `[${severity.toUpperCase()}] ${alertTitle} - ${productName}`,
      html: htmlContent,
    });

    console.log('Inventory alert email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Failed to send inventory alert email:', error);
    return { success: false, error: error.message };
  }
}

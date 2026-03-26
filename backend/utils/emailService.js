const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail', // Or your preferred email service
    auth: {
        user: process.env.EMAIL_USER || 'admin@riniyafashions.com',
        pass: process.env.EMAIL_PASS || 'your-email-password'
    }
});

/**
 * Send email notification
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - Email content in HTML
 */
const sendEmail = async (to, subject, html) => {
    try {
        const mailOptions = {
            from: `"Riniya Fashions" <${process.env.EMAIL_USER || 'admin@riniyafashions.com'}>`,
            to,
            subject,
            html
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: %s', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Email send error:', error);
        return { success: false, error: error.message };
    }
};

const sendOrderPlacedEmail = async (order, user, adminEmail = 'admin@riniyafashions.com') => {
    const orderDetailsHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee;">
            <h2 style="color: #8b1538; text-align: center;">Order Placed Successfully!</h2>
            <p>Dear ${user.name},</p>
            <p>Thank you for choosing <strong>Riniya Fashions</strong>. Your order has been placed successfully.</p>
            
            <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Item:</strong> ${order.orderType === 'uniform' ? order.uniformType : order.designName || 'Custom Order'}</p>
                <p><strong>Total Amount:</strong> ₹${order.totalPrice.toLocaleString()}</p>
                <p><strong>Status:</strong> Placed</p>
            </div>
            
            <p>We will start processing your order soon. You can track your order status in your dashboard.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="text-align: center; color: #888; font-size: 12px;">
                Riniya Fashions - We speak the language of fashion<br>
                This is an automated message, please do not reply.
            </p>
        </div>
    `;

    // Send to User
    await sendEmail(user.email, `Order Placed - ${order.orderId}`, orderDetailsHtml);

    // Send to Admin
    const adminHtml = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h3>New Order Received</h3>
            <p><strong>Order ID:</strong> ${order.orderId}</p>
            <p><strong>Customer:</strong> ${user.name} (${user.email})</p>
            <p><strong>Amount:</strong> ₹${order.totalPrice.toLocaleString()}</p>
            <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/admin" style="display: inline-block; padding: 10px 20px; background-color: #8b1538; color: white; text-decoration: none; border-radius: 5px;">View in Admin Dashboard</a>
        </div>
    `;
    await sendEmail(adminEmail, `NEW ORDER - ${order.orderId}`, adminHtml);
};

const sendOrderDeliveredEmail = async (order, user, adminEmail = 'admin@riniyafashions.com') => {
    const deliveredHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee;">
            <h2 style="color: #2e7d32; text-align: center;">Order Delivered Successfully!</h2>
            <p>Dear ${user.name},</p>
            <p>Great news! Your order <strong>${order.orderId}</strong> has been delivered successfully.</p>
            
            <div style="background-color: #f1f8e9; padding: 15px; border-radius: 8px; margin: 20px 0;">
                <p><strong>Order ID:</strong> ${order.orderId}</p>
                <p><strong>Item:</strong> ${order.orderType === 'uniform' ? order.uniformType : order.designName}</p>
                <p><strong>Amount:</strong> ₹${order.totalPrice.toLocaleString()}</p>
            </div>
            
            <p>We hope you love your new outfit! We would appreciate it if you could share your feedback on our website.</p>
            
            <div style="text-align: center; margin-top: 30px;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/order-history" style="background-color: #8b1538; color: white; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold;">Give Feedback</a>
            </div>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            <p style="text-align: center; color: #888; font-size: 12px;">
                Riniya Fashions - Your Style Partner
            </p>
        </div>
    `;

    // Send to User
    await sendEmail(user.email, `Order Delivered Successfully - ${order.orderId}`, deliveredHtml);

    // Send to Admin
    const adminHtml = `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
            <h3>Order Delivered</h3>
            <p>Order <strong>${order.orderId}</strong> for ${user.name} has been marked as Delivered.</p>
        </div>
    `;
    await sendEmail(adminEmail, `ORDER DELIVERED - ${order.orderId}`, adminHtml);
};

module.exports = {
    sendEmail,
    sendOrderPlacedEmail,
    sendOrderDeliveredEmail
};

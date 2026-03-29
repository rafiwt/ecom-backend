/**
 * Notification Service (Mock)
 * In a real production environment, this would integrate with 
 * SendGrid, Twilio, or FCM.
 */

const sendEmail = async (to, subject, body) => {
    console.log(`[EMAIL COMPONENT] Sending to: ${to}`);
    console.log(`[EMAIL COMPONENT] Subject: ${subject}`);
    console.log(`[EMAIL COMPONENT] Body: ${body}`);
    return true;
};

const sendSms = async (to, message) => {
    console.log(`[SMS COMPONENT] Sending to: ${to}`);
    console.log(`[SMS COMPONENT] Message: ${message}`);
    return true;
};

const notifyOrderStatusChange = async (user, order) => {
    const message = `Hi ${user.name || 'Customer'}, your order #${order.order_number} status is now: ${order.order_status}.`;
    await sendEmail(user.email, 'Order Status Update', message);
    if (user.phone) {
        await sendSms(user.phone, message);
    }
};

module.exports = {
    sendEmail,
    sendSms,
    notifyOrderStatusChange
};

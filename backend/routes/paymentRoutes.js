const express = require('express');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const auth = require('../middleware/auth');

const router = express.Router();

// Initialize Razorpay lazily (only when needed)
const getRazorpayInstance = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay credentials not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env file');
  }
  console.log('Initializing Razorpay with Key ID:', process.env.RAZORPAY_KEY_ID);
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Test endpoint - NO AUTH REQUIRED
router.post('/create-order-test', async (req, res) => {
  try {
    console.log('=== TEST CREATE ORDER (NO AUTH) ===');
    console.log('Body:', req.body);
    
    const { amount = 10000 } = req.body; // Default 100 INR

    console.log('Getting Razorpay instance...');
    const razorpay = getRazorpayInstance();

    const options = {
      amount: amount,
      currency: 'INR',
      receipt: `test_receipt_${Date.now()}`,
    };

    console.log('Creating order with options:', options);
    const order = await razorpay.orders.create(options);
    
    console.log('✓ Order created:', order.id);

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('✗ TEST ORDER ERROR:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      details: error.description || error
    });
  }
});

// Test endpoint to verify Razorpay credentials
router.get('/test', auth, async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();
    console.log('Razorpay instance created successfully');
    
    res.json({
      success: true,
      message: 'Razorpay is configured correctly',
      keyId: process.env.RAZORPAY_KEY_ID?.substring(0, 10) + '***'
    });
  } catch (error) {
    console.error('Razorpay test error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Create order
router.post('/create-order', auth, async (req, res) => {
  try {
    console.log('=== CREATE ORDER REQUEST ===');
    console.log('User ID:', req.user?.userId);
    console.log('Body:', req.body);
    
    const { amount } = req.body;

    if (!amount || amount < 100) {
      console.log('Invalid amount:', amount);
      return res.status(400).json({ 
        success: false, 
        error: 'Amount must be at least ₹1 (100 paise)' 
      });
    }

    console.log('Getting Razorpay instance...');
    const razorpay = getRazorpayInstance();

    const options = {
      amount: amount,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
    };

    console.log('Creating order with options:', options);
    const order = await razorpay.orders.create(options);
    
    console.log('Order created successfully:', {
      id: order.id,
      amount: order.amount,
      status: order.status
    });

    res.json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error('=== ORDER CREATION ERROR ===');
    console.error('Error message:', error.message);
    console.error('Error code:', error.code);
    console.error('Full error:', JSON.stringify(error, null, 2));
    
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to create order',
      code: error.code
    });
  }
});

// Verify payment
router.post('/verify', auth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ 
        success: false, 
        error: 'Missing payment details' 
      });
    }

    const body = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    const isAuthentic = expectedSignature === razorpay_signature;

    if (isAuthentic) {
      // Log successful payment (can be extended to save to database)
      console.log('Payment verified successfully:', {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        timestamp: new Date(),
      });

      res.json({ 
        success: true, 
        message: 'Payment verified successfully',
        paymentId: razorpay_payment_id,
      });
    } else {
      res.status(400).json({ 
        success: false, 
        message: 'Invalid payment signature' 
      });
    }
  } catch (error) {
    console.error('Verification error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Payment verification failed' 
    });
  }
});

// Get payment status
router.get('/status/:paymentId', auth, async (req, res) => {
  try {
    const razorpay = getRazorpayInstance();
    const { paymentId } = req.params;

    const payment = await razorpay.payments.fetch(paymentId);

    res.json({
      success: true,
      payment: {
        id: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        status: payment.status,
        method: payment.method,
        created_at: payment.created_at,
      },
    });
  } catch (error) {
    console.error('Fetch payment error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Failed to fetch payment' 
    });
  }
});

module.exports = router;

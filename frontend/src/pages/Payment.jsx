import { useState } from 'react';
import { Button } from '../components/ui/button';
import { Card } from '../components/ui/card';

export default function Payment() {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePayment = async () => {
    if (!amount || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('You must be logged in to make a payment');
        setLoading(false);
        return;
      }

      // Call backend to create order
      let response;
      try {
        response = await fetch('http://localhost:5000/api/payment/create-order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
          },
          body: JSON.stringify({ amount: parseInt(amount) * 100 }), // Amount in paise
        });
      } catch (fetchErr) {
        console.error('Network error:', fetchErr);
        setError('Network error: ' + fetchErr.message);
        setLoading(false);
        return;
      }

      // Check response exists
      if (!response) {
        setError('No response from server');
        setLoading(false);
        return;
      }

      let data;
      try {
        data = await response.json();
      } catch (jsonErr) {
        console.error('JSON parse error:', jsonErr);
        setError('Invalid response format from server');
        setLoading(false);
        return;
      }

      // Handle authentication errors
      if (response.status === 401 || response.status === 403) {
        console.error('Auth error:', response.status, data);
        setError('Session expired. Please log in again.');
        localStorage.removeItem('token');
        setLoading(false);
        return;
      }

      // Handle other server errors
      if (!response.ok) {
        console.error('Server error:', response.status, data);
        setError(data?.error || data?.message || `Server error: ${response.status}`);
        setLoading(false);
        return;
      }

      // Check for success flag
      if (!data.success && !data.orderId) {
        console.error('Order creation failed:', data);
        setError(data.error || 'Failed to create order');
        setLoading(false);
        return;
      }

      // Validate orderId exists
      if (!data.orderId) {
        console.error('No orderId in response:', data);
        setError('Failed to create order - no order ID returned');
        setLoading(false);
        return;
      }

      // Validate Razorpay is loaded
      if (!window.Razorpay) {
        console.error('Razorpay not loaded');
        setError('Razorpay payment gateway not loaded. Please refresh the page.');
        setLoading(false);
        return;
      }

      // Open Razorpay checkout
      const options = {
        key: data.key,
        amount: data.amount,
        currency: 'INR',
        name: 'Crop Estimation',
        description: 'Premium Features Payment',
        order_id: data.orderId,
        handler: async (response) => {
          try {
            // Verify payment on backend
            const verifyResponse = await fetch('http://localhost:5000/api/payment/verify', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (verifyData.success) {
              setSuccess('Payment successful! Thank you.');
              setAmount('');
              setTimeout(() => setSuccess(''), 5000);
            } else {
              setError('Payment verification failed: ' + (verifyData.message || verifyData.error));
            }
          } catch (err) {
            console.error('Verification error:', err);
            setError('Payment verification error: ' + err.message);
          }
          setLoading(false);
        },
        prefill: {
          name: localStorage.getItem('userName') || '',
          email: localStorage.getItem('userEmail') || '',
        },
        theme: {
          color: '#3399cc',
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error) {
      console.error('Payment error:', error);
      setError('Payment failed: ' + (error?.message || 'Unknown error'));
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-md mx-auto">
        <Card className="p-8 shadow-lg">
          <h1 className="text-3xl font-bold mb-2 text-gray-800">Make Payment</h1>
          <p className="text-gray-500 mb-6">Pay for premium features</p>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md text-red-600 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md text-green-600 text-sm">
              {success}
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (₹)
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              min="1"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">Minimum amount: ₹1</p>
          </div>

          <Button
            onClick={handlePayment}
            disabled={loading || !amount}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md disabled:bg-gray-400 transition"
          >
            {loading ? 'Processing...' : `Pay ₹${amount || 0}`}
          </Button>

          <p className="text-xs text-gray-400 text-center mt-4">
            Powered by Razorpay
          </p>
        </Card>
      </div>
    </div>
  );
}

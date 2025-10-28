import { useCallback } from 'react';

export type PayPalOrderDetails = {
  intent: 'CAPTURE' | 'AUTHORIZE';
  purchase_units: Array<{
    amount: { currency_code: string; value: string };
    description?: string;
  }>;
  application_context?: { return_url: string; cancel_url: string };
};

const useCreatePayPalOrder = () => {
  const createOrder = useCallback(async (orderDetails: PayPalOrderDetails) => {
    const res = await fetch('/api/paypal/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderDetails),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Failed to create PayPal order');
    }
    return res.json() as Promise<{ orderId: string; approvalUrl?: string }>;
  }, []);
  return { createOrder };
};

export default useCreatePayPalOrder;

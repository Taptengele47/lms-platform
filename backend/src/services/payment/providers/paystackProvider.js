const env = require('../../../config/env');
const PaymentProvider = require('../PaymentProvider');

const PAYSTACK_BASE = 'https://api.paystack.co';

class PaystackProvider extends PaymentProvider {
  constructor() {
    super();
    this.secretKey = env.paystack.secretKey;
  }

  async _request(path, options = {}) {
    const res = await fetch(`${PAYSTACK_BASE}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${this.secretKey}`,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
    const data = await res.json();
    if (!res.ok || data.status === false) {
      throw new Error(data.message || 'Paystack request failed');
    }
    return data;
  }

  // Paystack works in the smallest currency unit (e.g. cents for KES/USD),
  // same convention as Stripe.
  async createCheckout({ order, currency, successUrl, email }) {
    const data = await this._request('/transaction/initialize', {
      method: 'POST',
      body: JSON.stringify({
        email, // required by Paystack - the payer's email
        amount: Math.round(Number(order.total) * 100),
        currency: (currency || 'KES').toUpperCase(),
        // Paystack has one callback_url, not separate success/cancel URLs -
        // a cancelled/abandoned checkout just never redirects anywhere.
        callback_url: successUrl,
        metadata: { orderId: order.id },
      }),
    });

    return { redirectUrl: data.data.authorization_url, providerRef: data.data.reference };
  }

  async verifyPayment({ reference }) {
    const data = await this._request(`/transaction/verify/${encodeURIComponent(reference)}`);
    return {
      success: data.data.status === 'success',
      providerRef: data.data.reference,
      amount: (data.data.amount || 0) / 100,
      currency: (data.data.currency || 'KES').toUpperCase(),
    };
  }

  async refund({ providerRef, amount }) {
    const data = await this._request('/refund', {
      method: 'POST',
      body: JSON.stringify({
        transaction: providerRef,
        amount: amount ? Math.round(amount * 100) : undefined,
      }),
    });
    return { success: true, refundId: data.data?.id };
  }
}

module.exports = PaystackProvider;

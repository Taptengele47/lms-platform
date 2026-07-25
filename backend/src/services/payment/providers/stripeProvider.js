const Stripe = require('stripe');
const env = require('../../../config/env');
const PaymentProvider = require('../PaymentProvider');

class StripeProvider extends PaymentProvider {
  constructor() {
    super();
    this.stripe = new Stripe(env.stripe.secretKey);
  }

  async createCheckout({ order, currency, successUrl, cancelUrl }) {
    const session = await this.stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: order.items.map((item) => ({
        price_data: {
          currency: currency.toLowerCase(),
          product_data: { name: item.course.title },
          unit_amount: Math.round(Number(item.price) * 100),
        },
        quantity: 1,
      })),
      metadata: { orderId: order.id },
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return { redirectUrl: session.url, providerRef: session.id };
  }

  async verifyPayment({ reference }) {
    const session = await this.stripe.checkout.sessions.retrieve(reference, {
      expand: ['payment_intent'],
    });

    return {
      success: session.payment_status === 'paid',
      providerRef: session.payment_intent?.id || session.id,
      amount: (session.amount_total || 0) / 100,
      currency: (session.currency || 'usd').toUpperCase(),
    };
  }

  // Handles a raw Stripe webhook request - signature verification happens
  // here since Stripe requires the exact raw request body.
  constructEvent(rawBody, signature) {
    return this.stripe.webhooks.constructEvent(rawBody, signature, env.stripe.webhookSecret);
  }

  async refund({ providerRef, amount }) {
    const refund = await this.stripe.refunds.create({
      payment_intent: providerRef,
      amount: amount ? Math.round(amount * 100) : undefined,
    });
    return { success: refund.status === 'succeeded', refundId: refund.id };
  }
}

module.exports = StripeProvider;

/**
 * PaymentProvider is the interface every payment gateway integration must
 * implement. This is what makes the payment layer "configurable": the
 * checkout controller only ever talks to this shape, never to Stripe,
 * PayPal, Flutterwave, etc. directly. To add a new gateway:
 *
 *   1. Create src/services/payment/providers/<gateway>Provider.js
 *   2. Implement the methods below
 *   3. Register it in paymentService.js's `providers` map
 *
 * Not all methods make sense for every gateway (e.g. bank transfer has no
 * redirect checkout) - implementations may throw "not supported" for those.
 */
class PaymentProvider {
  /**
   * Create a checkout/payment session for an order.
   * @param {{ order: object, currency: string, email?: string, successUrl: string, cancelUrl: string }} params
   * @returns {Promise<{ redirectUrl?: string, clientSecret?: string, providerRef: string }>}
   */
  async createCheckout(params) {
    throw new Error('createCheckout not implemented');
  }

  /**
   * Verify / confirm a payment after the provider redirects back or fires a webhook.
   * @param {{ reference: string, rawPayload?: any, signature?: string }} params
   * @returns {Promise<{ success: boolean, providerRef: string, amount: number, currency: string }>}
   */
  async verifyPayment(params) {
    throw new Error('verifyPayment not implemented');
  }

  /**
   * Refund a previously captured payment, in full or in part.
   * @param {{ providerRef: string, amount?: number }} params
   */
  async refund(params) {
    throw new Error('refund not implemented');
  }
}

module.exports = PaymentProvider;

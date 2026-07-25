const StripeProvider = require('./providers/stripeProvider');
const PaystackProvider = require('./providers/paystackProvider');

// Lazily instantiated singletons, one per gateway.
const instances = {};

// Registry of available providers. Stripe and Paystack are fully
// implemented; the rest are wired for configuration but need their provider
// classes implemented following PaymentProvider's interface (see
// providers/stripeProvider.js or providers/paystackProvider.js as examples).
const registry = {
  STRIPE: () => new StripeProvider(),
  PAYSTACK: () => new PaystackProvider(),
  PAYPAL: () => {
    throw new Error('PayPal provider not yet implemented - see PaymentProvider.js');
  },
  FLUTTERWAVE: () => {
    throw new Error('Flutterwave provider not yet implemented - see PaymentProvider.js');
  },
  WISE: () => {
    throw new Error('Wise provider not yet implemented - see PaymentProvider.js');
  },
  RAZORPAY: () => {
    throw new Error('Razorpay provider not yet implemented - see PaymentProvider.js');
  },
  MPESA: () => {
    throw new Error('M-Pesa provider not yet implemented - see PaymentProvider.js');
  },
  BANK_TRANSFER: () => {
    throw new Error('Bank transfer provider not yet implemented - see PaymentProvider.js');
  },
};

function getProvider(gateway) {
  const key = gateway.toUpperCase();
  if (!registry[key]) throw new Error(`Unknown payment gateway: ${gateway}`);
  if (!instances[key]) instances[key] = registry[key]();
  return instances[key];
}

module.exports = { getProvider };

const prisma = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const env = require('../config/env');
const { getProvider } = require('../services/payment/paymentService');
const emailService = require('../services/email.service');

// POST /payments/create
// Body: { courseIds: string[], couponCode?: string, gateway: 'STRIPE' | ... }
const createPayment = asyncHandler(async (req, res) => {
  const { courseIds, couponCode, gateway = 'STRIPE' } = req.body;
  if (!Array.isArray(courseIds) || courseIds.length === 0) {
    throw ApiError.badRequest('At least one course is required');
  }

  const courses = await prisma.course.findMany({ where: { id: { in: courseIds } } });
  if (courses.length !== courseIds.length) throw ApiError.notFound('One or more courses not found');

  // All courses in one checkout must share a currency - summing raw prices
  // across different currencies (e.g. USD + KES) would produce a
  // meaningless total. This also fixes a real bug: the order used to
  // silently default to "USD" regardless of what the courses were actually
  // priced in, so a KES-priced course could get charged as if it were USD.
  const currencies = new Set(courses.map((c) => c.currency));
  if (currencies.size > 1) {
    throw ApiError.badRequest(
      'All courses in your cart must use the same currency to check out together. Please check out mixed-currency courses separately.'
    );
  }
  const orderCurrency = courses[0].currency;

  const subtotal = courses.reduce((sum, c) => sum + Number(c.discountPrice ?? c.price), 0);

  let discountTotal = 0;
  let coupon = null;
  if (couponCode) {
    coupon = await prisma.coupon.findUnique({ where: { code: couponCode } });
    if (!coupon || !coupon.isActive || (coupon.expiresAt && coupon.expiresAt < new Date())) {
      throw ApiError.badRequest('Coupon is invalid or has expired');
    }
    discountTotal =
      coupon.type === 'PERCENTAGE' ? (subtotal * Number(coupon.value)) / 100 : Number(coupon.value);
  }

  const total = Math.max(subtotal - discountTotal, 0);

  const order = await prisma.order.create({
    data: {
      userId: req.user.id,
      subtotal,
      discountTotal,
      total,
      currency: orderCurrency,
      couponId: coupon?.id,
      invoiceNumber: `INV-${Date.now()}`,
      items: {
        create: courses.map((c) => ({ courseId: c.id, price: c.discountPrice ?? c.price })),
      },
    },
    include: { items: { include: { course: true } } },
  });

  // Free-after-discount orders skip the payment gateway entirely.
  if (total === 0) {
    await finalizeOrder(order.id);
    return res.json({ success: true, data: { free: true, orderId: order.id } });
  }

  const provider = getProvider(gateway);
  const checkout = await provider.createCheckout({
    order,
    currency: order.currency,
    email: req.user.email,
    successUrl: `${env.clientUrl}/checkout/success?orderId=${order.id}`,
    cancelUrl: `${env.clientUrl}/checkout/cancelled?orderId=${order.id}`,
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      gateway,
      gatewayRef: checkout.providerRef,
      amount: total,
      currency: order.currency,
    },
  });

  res.json({ success: true, data: { orderId: order.id, ...checkout } });
});

// POST /payments/verify - called from the client success page, or by a webhook handler
const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId } = req.body;

  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment) throw ApiError.notFound('Payment record not found');

  const provider = getProvider(payment.gateway);
  const result = await provider.verifyPayment({ reference: payment.gatewayRef });

  if (!result.success) {
    await prisma.payment.update({ where: { id: payment.id }, data: { status: 'FAILED' } });
    return res.status(402).json({ success: false, message: 'Payment was not successful' });
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: 'PAID', gatewayRef: result.providerRef },
  });

  await finalizeOrder(orderId);

  res.json({ success: true, message: 'Payment verified, course unlocked' });
});

// Shared logic once a payment is confirmed: mark order paid, create
// enrollments, send confirmation email + invoice.
async function finalizeOrder(orderId) {
  const order = await prisma.order.update({
    where: { id: orderId },
    data: { status: 'PAID' },
    include: { items: true, user: true },
  });

  await prisma.enrollment.createMany({
    data: order.items.map((item) => ({ userId: order.userId, courseId: item.courseId })),
    skipDuplicates: true,
  });

  await emailService.sendPurchaseConfirmation(order.user, order);
}

// POST /payments/refund (admin)
const refundPayment = asyncHandler(async (req, res) => {
  const { orderId, amount } = req.body;

  const payment = await prisma.payment.findUnique({ where: { orderId } });
  if (!payment) throw ApiError.notFound('Payment record not found');

  const provider = getProvider(payment.gateway);
  await provider.refund({ providerRef: payment.gatewayRef, amount });

  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      status: 'REFUNDED',
      refundedAmount: amount ?? payment.amount,
    },
  });
  await prisma.order.update({ where: { id: orderId }, data: { status: 'REFUNDED' } });

  res.json({ success: true, message: 'Refund processed' });
});

// GET /payments/history - the current user's own payment/order history
const paymentHistory = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user.id },
    include: { items: { include: { course: true } }, payment: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ success: true, data: orders });
});

module.exports = { createPayment, verifyPayment, refundPayment, paymentHistory, finalizeOrder };

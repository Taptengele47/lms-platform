const faqs = [
  {
    q: 'Can I access courses from anywhere in the world?',
    a: 'Yes. LearnHub supports learners in every country, with local payment options and automatic currency conversion at checkout.',
  },
  {
    q: 'Do I get a certificate when I finish a course?',
    a: 'Most courses issue a downloadable, QR-verified certificate once you complete every lesson and pass any required quizzes.',
  },
  {
    q: "What if I'm not satisfied with a course?",
    a: 'Reach out from your payment history within the refund window and our team will process it for you.',
  },
  {
    q: 'Can I become an instructor?',
    a: 'Yes — apply from your account, and an administrator will review and approve your instructor profile before you can publish courses.',
  },
  {
    q: 'What payment methods are supported?',
    a: 'Cards via Stripe today, with PayPal, Flutterwave, Paystack, Razorpay, M-Pesa, Wise, and bank transfer on the roadmap.',
  },
];

export default function FAQ() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Frequently asked questions</h1>
      <div className="mt-6 divide-y divide-chalk-200">
        {faqs.map((f) => (
          <details key={f.q} className="py-4">
            <summary className="cursor-pointer list-none font-medium text-ink-900">{f.q}</summary>
            <p className="mt-2 text-sm text-ink-500">{f.a}</p>
          </details>
        ))}
      </div>
    </div>
  );
}

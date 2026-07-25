import { useState } from 'react';
import Button from '../components/ui/Button';

export default function Contact() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Contact us</h1>
      <p className="mt-2 text-sm text-ink-500">
        Questions about a course, a payment, or becoming an instructor — we usually reply within a day.
      </p>

      {sent ? (
        <p className="mt-8 rounded-xl2 border border-forest-400 bg-forest-400/5 p-4 text-sm text-forest-700">
          Thanks — your message has been noted. (This form is UI-only right
          now; wire it to an endpoint or a mail service to actually send it.)
        </p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
          className="mt-8 flex flex-col gap-4"
        >
          <label className="flex flex-col gap-1 text-sm">
            Name
            <input required className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Email
            <input type="email" required className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500" />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Message
            <textarea required rows={4} className="rounded-lg border border-chalk-300 px-3 py-2 outline-none focus:border-forest-500" />
          </label>
          <Button type="submit">Send message</Button>
        </form>
      )}
    </div>
  );
}

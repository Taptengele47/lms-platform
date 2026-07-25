import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Code2, LineChart, ShieldCheck, BrainCircuit, Cloud, Palette,
  Megaphone, Wallet, Camera, Briefcase, Languages, Music,
} from 'lucide-react';
import { coursesApi } from '../api/courses.api';
import { newsletterApi } from '../api/extras.api';
import CourseCard from '../components/course/CourseCard';
import Button from '../components/ui/Button';

const categories = [
  { name: 'Programming', icon: Code2 },
  { name: 'Data Science', icon: LineChart },
  { name: 'Cybersecurity', icon: ShieldCheck },
  { name: 'AI', icon: BrainCircuit },
  { name: 'Cloud Computing', icon: Cloud },
  { name: 'Design', icon: Palette },
  { name: 'Marketing', icon: Megaphone },
  { name: 'Finance', icon: Wallet },
  { name: 'Photography', icon: Camera },
  { name: 'Business', icon: Briefcase },
  { name: 'Languages', icon: Languages },
  { name: 'Music', icon: Music },
];

const faqs = [
  {
    q: 'Can I access courses from anywhere in the world?',
    a: 'Yes. LearnHub supports learners in every country, with local payment options and automatic currency conversion at checkout.',
  },
  {
    q: 'Do I get a certificate when I finish a course?',
    a: 'Most courses issue a downloadable, QR-verified certificate the moment you complete every lesson and pass any required quizzes.',
  },
  {
    q: 'What if I\u2019m not satisfied with a course?',
    a: 'Reach out from your payment history within the refund window and our team will process it for you.',
  },
];

export default function Home() {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState(null); // null | 'submitting' | 'success' | 'error'

  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    setNewsletterStatus('submitting');
    try {
      await newsletterApi.subscribe(newsletterEmail);
      setNewsletterStatus('success');
      setNewsletterEmail('');
    } catch {
      setNewsletterStatus('error');
    }
  };

  const { data: featured } = useQuery({
    queryKey: ['courses', 'featured'],
    queryFn: () => coursesApi.list({ sort: 'popular', limit: 8 }).then((r) => r.data.data),
  });

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-chalk-200 bg-gradient-to-b from-white to-chalk-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-20 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="font-mono text-xs uppercase tracking-widest text-forest-600">
              190+ countries &middot; 40,000+ courses
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-ink-900 md:text-5xl">
              Learn the skill the world is hiring for.
            </h1>
            <p className="mt-4 max-w-md text-ink-500">
              Practical, instructor-led courses in tech, business, and the
              creative arts — with certificates that prove what you can do.
            </p>
            <form
              className="mt-8 flex max-w-md items-center gap-2 rounded-full border border-chalk-300 bg-white p-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                const q = new FormData(e.currentTarget).get('q');
                window.location.href = `/courses?search=${encodeURIComponent(q || '')}`;
              }}
            >
              <input
                name="q"
                placeholder="Try 'React', 'financial modeling', 'Spanish'…"
                className="w-full bg-transparent px-3 text-sm outline-none"
              />
              <Button type="submit">Search</Button>
            </form>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-xl2 border border-chalk-200 bg-ink-900 p-8 text-chalk-100"
          >
            <p className="font-mono text-xs uppercase tracking-widest text-marigold-300">
              Your progress
            </p>
            <p className="mt-3 font-display text-2xl">Advanced React Patterns</p>
            <div className="mt-4 h-2 w-full rounded-full bg-white/10">
              <div className="h-2 w-2/3 rounded-full bg-forest-400" />
            </div>
            <p className="mt-2 text-sm text-chalk-300">66% complete &middot; 4 lessons left</p>
          </motion.div>
        </div>
      </section>

      {/* Category rail - signature "tabbed folder" element */}
      <section className="mx-auto max-w-7xl px-6 py-14">
        <h2 className="font-display text-2xl font-semibold text-ink-900">Explore by category</h2>
        <div className="mt-6 flex gap-3 overflow-x-auto pb-2">
          {categories.map(({ name, icon: Icon }) => (
            <Link
              key={name}
              to={`/courses?category=${name.toLowerCase().replace(/\s+/g, '-')}`}
              className="flex min-w-[140px] shrink-0 flex-col items-start gap-3 rounded-t-xl2 border border-b-0 border-chalk-200 bg-white px-4 py-4 hover:border-forest-400"
              style={{ borderBottomWidth: '3px', borderBottomColor: 'transparent' }}
            >
              <Icon className="h-5 w-5 text-forest-500" />
              <span className="text-sm font-medium text-ink-900">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured courses */}
      <section className="mx-auto max-w-7xl px-6 py-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-ink-900">Trending this week</h2>
          <Link to="/courses" className="text-sm font-medium text-forest-600 hover:underline">
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(featured || []).map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
          {!featured && (
            <p className="col-span-full text-sm text-ink-500">Loading courses…</p>
          )}
          {featured?.length === 0 && (
            <p className="col-span-full text-sm text-ink-500">
              No published courses yet — check back soon.
            </p>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <h2 className="font-display text-2xl font-semibold text-ink-900">What learners say</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            { name: 'Amara O.', quote: 'Went from spreadsheets to a full data analyst role in four months.' },
            { name: 'Diego R.', quote: 'The certificate on my LinkedIn opened doors I didn\u2019t expect.' },
            { name: 'Priya S.', quote: 'Clear instructors, real projects — not just slides.' },
          ].map((t) => (
            <div key={t.name} className="rounded-xl2 border border-chalk-200 bg-white p-6">
              <p className="text-ink-700">"{t.quote}"</p>
              <p className="mt-4 font-mono text-xs text-ink-500">{t.name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-6 py-10">
        <h2 className="font-display text-2xl font-semibold text-ink-900">Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-chalk-200">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none font-medium text-ink-900">
                {f.q}
              </summary>
              <p className="mt-2 text-sm text-ink-500">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Newsletter */}
      <section className="bg-ink-900 py-16">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="font-display text-2xl font-semibold text-chalk-50">
            Get new courses in your inbox
          </h2>
          {newsletterStatus === 'success' ? (
            <p className="mt-6 text-sm text-forest-400">You're subscribed — welcome aboard.</p>
          ) : (
            <form
              className="mt-6 flex items-center gap-2 rounded-full bg-white p-1.5"
              onSubmit={handleNewsletterSubmit}
            >
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent px-3 text-sm text-ink-900 outline-none"
              />
              <Button type="submit" disabled={newsletterStatus === 'submitting'}>
                {newsletterStatus === 'submitting' ? 'Subscribing…' : 'Subscribe'}
              </Button>
            </form>
          )}
          {newsletterStatus === 'error' && (
            <p className="mt-3 text-sm text-red-400">Something went wrong — try again.</p>
          )}
        </div>
      </section>
    </div>

  );
}

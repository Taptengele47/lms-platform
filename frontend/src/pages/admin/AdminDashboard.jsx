import { Link } from 'react-router-dom';
import { BookOpen, Users, DollarSign, Award } from 'lucide-react';

const sections = [
  { label: 'Courses', to: '/admin/courses', icon: BookOpen, desc: 'Create, edit, publish, and archive courses' },
  { label: 'Learners', to: '/admin/learners', icon: Users, desc: 'Manage accounts, suspensions, progress' },
  { label: 'Sales', to: '/admin/sales', icon: DollarSign, desc: 'Revenue, refunds, and payment history' },
  { label: 'Certificates', to: '/admin/certificates', icon: Award, desc: 'Issued certificates and verification' },
];

export default function AdminDashboard() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-3xl font-semibold text-ink-900">Admin dashboard</h1>
      <p className="mt-2 text-sm text-ink-500">
        Platform-wide stats connect to <code className="font-mono text-xs">GET /admin/dashboard</code> once implemented.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {sections.map(({ label, to, icon: Icon, desc }) => (
          <Link
            key={label}
            to={to}
            className="rounded-xl2 border border-chalk-200 bg-white p-5 hover:border-forest-400"
          >
            <Icon className="h-5 w-5 text-forest-500" />
            <p className="mt-3 font-display text-lg font-semibold text-ink-900">{label}</p>
            <p className="mt-1 text-sm text-ink-500">{desc}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

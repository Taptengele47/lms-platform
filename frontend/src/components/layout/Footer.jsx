import { Link } from 'react-router-dom';

const columns = [
  {
    title: 'Learn',
    links: [
      { label: 'Browse courses', to: '/courses' },
      { label: 'Categories', to: '/courses' },
      { label: 'Become an instructor', to: '/instructor/apply' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', to: '/about' },
      { label: 'Contact', to: '/contact' },
      { label: 'FAQ', to: '/faq' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-chalk-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <p className="font-display text-lg font-semibold text-ink-900">LearnHub</p>
          <p className="mt-2 max-w-xs text-sm text-ink-500">
            Skills for a changing world, taught by practitioners in over 190 countries.
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <p className="font-mono text-xs uppercase tracking-wide text-ink-500">{col.title}</p>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="text-ink-700 hover:text-forest-600">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-chalk-200 py-4 text-center text-xs text-ink-500">
        © {new Date().getFullYear()} LearnHub. All rights reserved.
      </div>
    </footer>
  );
}

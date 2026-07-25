import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, BookOpen, FolderTree, Users, DollarSign, Tag, UserPlus, Award, Star } from 'lucide-react';

const links = [
  { to: '/admin', end: true, label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/courses', label: 'Courses', icon: BookOpen },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/learners', label: 'Learners', icon: Users },
  { to: '/admin/instructor-applications', label: 'Applications', icon: UserPlus },
  { to: '/admin/sales', label: 'Sales', icon: DollarSign },
  { to: '/admin/coupons', label: 'Coupons', icon: Tag },
  { to: '/admin/certificates', label: 'Certificates', icon: Award },
  { to: '/admin/reviews', label: 'Reviews', icon: Star },
];

export default function AdminLayout() {
  return (
    <div className="mx-auto flex max-w-7xl gap-8 px-6 py-8">
      <nav className="w-52 shrink-0 space-y-1">
        {links.map(({ to, end, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${
                isActive ? 'bg-forest-500/10 font-medium text-forest-700' : 'text-ink-700 hover:bg-chalk-100'
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="flex-1">
        <Outlet />
      </div>
    </div>
  );
}

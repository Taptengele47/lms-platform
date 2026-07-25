import { NavLink, Outlet } from 'react-router-dom';
import { LayoutDashboard, Heart, Award, Receipt, Bell, Settings as SettingsIcon } from 'lucide-react';

const links = [
  { to: '/dashboard', end: true, label: 'My learning', icon: LayoutDashboard },
  { to: '/dashboard/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/dashboard/certificates', label: 'Certificates', icon: Award },
  { to: '/dashboard/payments', label: 'Payment history', icon: Receipt },
  { to: '/dashboard/notifications', label: 'Notifications', icon: Bell },
  { to: '/dashboard/settings', label: 'Settings', icon: SettingsIcon },
];

export default function AccountLayout() {
  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-6 py-8">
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

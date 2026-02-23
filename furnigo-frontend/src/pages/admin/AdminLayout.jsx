import { Outlet, Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../context/store';

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: '📊', exact: true },
  { to: '/admin/users', label: 'Users', icon: '👥' },
  { to: '/admin/listings', label: 'Listings', icon: '🏠' },
  { to: '/admin/bookings', label: 'Bookings', icon: '📦' },
  { to: '/admin/kyc', label: 'KYC Queue', icon: '🪪' },
  { to: '/admin/revenue', label: 'Revenue', icon: '💰' },
];

export default function AdminLayout() {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-dark-bg">
      <aside className="w-64 bg-gray-900 text-white flex flex-col">
        <div className="p-5 border-b border-gray-800">
          <div className="font-display font-bold text-xl">Furni<span className="text-brand-400">Go</span> Admin</div>
          <div className="text-xs text-gray-400 mt-1">{user?.name}</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(item => {
            const isActive = item.exact ? location.pathname === item.to : location.pathname.startsWith(item.to);
            return (
              <Link key={item.to} to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-brand-500 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}>
                <span>{item.icon}</span>{item.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-gray-800">
          <Link to="/" className="flex items-center gap-2 text-xs text-gray-400 hover:text-white mb-2">← Back to site</Link>
          <button onClick={logout} className="text-xs text-red-400 hover:text-red-300">Sign out</button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto"><Outlet /></main>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';

const statusColors = { pending: 'status-pending', confirmed: 'status-confirmed', approved: 'status-confirmed', out_for_delivery: 'status-confirmed', delivered: 'status-delivered', completed: 'status-completed', cancelled: 'status-cancelled' };

export default function RenterDashboard() {
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    bookingsAPI.getMyBookings({ limit: 20 }).then(res => {
      setBookings(res.data.data.bookings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const filtered = activeTab === 'all' ? bookings : bookings.filter(b => b.status === activeTab);

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">My Rentals</h1>
            <p className="text-gray-500 text-sm mt-0.5">Welcome back, {user?.name?.split(' ')[0]}</p>
          </div>
          <Link to="/listings" className="btn-primary text-sm py-2">+ Find Items</Link>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          {[
            { label: 'Total', val: bookings.length, icon: '📦' },
            { label: 'Active', val: bookings.filter(b => ['delivered', 'approved', 'out_for_delivery'].includes(b.status)).length, icon: '🟢' },
            { label: 'Completed', val: bookings.filter(b => b.status === 'completed').length, icon: '✅' },
          ].map(s => (
            <div key={s.label} className="card p-4 text-center">
              <div className="text-xl mb-1">{s.icon}</div>
              <div className="font-display text-2xl font-bold text-gray-900 dark:text-white">{s.val}</div>
              <div className="text-xs text-gray-500">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
          {['all', 'pending', 'confirmed', 'delivered', 'completed', 'cancelled'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-shrink-0 px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab ? 'bg-brand-500 text-white' : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-dark-border'}`}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 card">
            <div className="text-5xl mb-4">📦</div>
            <h3 className="font-display text-lg font-bold mb-2">No bookings found</h3>
            <p className="text-gray-500 text-sm mb-4">Browse listings and book your first item</p>
            <Link to="/listings" className="btn-primary">Browse Items</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(booking => (
              <Link to={`/bookings/${booking._id}`} key={booking._id}
                className="card p-4 flex gap-4 items-center hover:shadow-md transition-shadow">
                <img src={booking.listing?.images?.[0]?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'}
                  alt="" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1">{booking.listing?.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(booking.duration?.startDate).toLocaleDateString('en-IN')} – {new Date(booking.duration?.endDate).toLocaleDateString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500">Owner: {booking.owner?.name}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`badge text-xs ${statusColors[booking.status] || 'status-pending'}`}>{booking.status}</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">₹{booking.pricing?.totalAmount?.toLocaleString('en-IN')}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

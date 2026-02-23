import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingsAPI, listingsAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

const statusColors = { pending: 'status-pending', confirmed: 'status-confirmed', approved: 'status-confirmed', delivered: 'status-delivered', completed: 'status-completed', cancelled: 'status-cancelled' };

export default function OwnerDashboard() {
  const { user } = useAuthStore();
  const [bookings, setBookings] = useState([]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('bookings');

  useEffect(() => {
    Promise.all([
      bookingsAPI.getOwnerBookings({ limit: 20 }),
      listingsAPI.getMyListings(),
    ]).then(([bRes, lRes]) => {
      setBookings(bRes.data.data.bookings || []);
      setListings(lRes.data.data.listings || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleApprove = async (bookingId) => {
    try {
      await bookingsAPI.updateStatus(bookingId, { status: 'approved' });
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: 'approved' } : b));
      toast.success('Booking approved!');
    } catch { toast.error('Failed'); }
  };

  const handleReject = async (bookingId) => {
    if (!window.confirm('Reject this booking?')) return;
    try {
      await bookingsAPI.cancel(bookingId, { reason: 'Owner rejected' });
      setBookings(prev => prev.map(b => b._id === bookingId ? { ...b, status: 'cancelled' } : b));
      toast.success('Booking rejected');
    } catch { toast.error('Failed'); }
  };

  const totalEarnings = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.pricing?.ownerAmount || 0), 0);
  const pendingApprovals = bookings.filter(b => b.status === 'confirmed').length;

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Owner Dashboard</h1>
            <p className="text-gray-500 text-sm mt-0.5">Manage your listings and bookings</p>
          </div>
          <Link to="/listings/add" className="btn-primary text-sm py-2">+ New Listing</Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Listings', val: listings.length, icon: '🏠', color: 'text-blue-600' },
            { label: 'Total Bookings', val: bookings.length, icon: '📅', color: 'text-purple-600' },
            { label: 'Pending Approvals', val: pendingApprovals, icon: '⏳', color: 'text-yellow-600' },
            { label: 'Total Earnings', val: `₹${totalEarnings.toLocaleString('en-IN')}`, icon: '💰', color: 'text-green-600' },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <div className="text-xl mb-2">{s.icon}</div>
              <div className={`font-display text-xl font-bold ${s.color}`}>{s.val}</div>
              <div className="text-xs text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Pending approvals banner */}
        {pendingApprovals > 0 && (
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-2xl p-4 mb-5 flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-yellow-800 dark:text-yellow-300">Action Required</p>
              <p className="text-sm text-yellow-700 dark:text-yellow-400">{pendingApprovals} booking{pendingApprovals > 1 ? 's' : ''} waiting for your approval</p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-4">
          {['bookings', 'listings'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab ? 'bg-brand-500 text-white' : 'bg-white dark:bg-dark-card text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-dark-border'}`}>
              {tab === 'bookings' ? `📅 Bookings (${bookings.length})` : `🏠 Listings (${listings.length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)}</div>
        ) : activeTab === 'bookings' ? (
          <div className="space-y-3">
            {bookings.length === 0 ? (
              <div className="text-center py-16 card">
                <div className="text-5xl mb-4">📅</div>
                <h3 className="font-display text-lg font-bold mb-2">No bookings yet</h3>
                <p className="text-gray-500 text-sm">Your bookings will appear here once renters book your items</p>
              </div>
            ) : bookings.map(booking => (
              <div key={booking._id} className="card p-4">
                <div className="flex gap-4 items-center">
                  <img src={booking.listing?.images?.[0]?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'}
                    alt="" className="w-14 h-14 rounded-xl object-cover flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1">{booking.listing?.title}</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Renter: <strong>{booking.renter?.name}</strong> · {booking.renter?.phone}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(booking.duration?.startDate).toLocaleDateString('en-IN')} – {new Date(booking.duration?.endDate).toLocaleDateString('en-IN')}
                      <span className="ml-2">({booking.duration?.totalDays} days)</span>
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className={`badge text-xs ${statusColors[booking.status] || 'status-pending'}`}>{booking.status}</span>
                    <p className="text-sm font-bold text-gray-900 dark:text-white mt-1">₹{booking.pricing?.ownerAmount?.toLocaleString('en-IN')}</p>
                    <p className="text-xs text-gray-400">your earnings</p>
                  </div>
                </div>
                {booking.status === 'confirmed' && (
                  <div className="flex gap-2 mt-3 pt-3 border-t border-gray-100 dark:border-dark-border">
                    <button onClick={() => handleApprove(booking._id)} className="btn-primary text-sm py-1.5 flex-1">✅ Approve</button>
                    <button onClick={() => handleReject(booking._id)} className="flex-1 border border-red-200 text-red-600 font-medium py-1.5 px-3 rounded-lg text-sm hover:bg-red-50 transition-colors">❌ Reject</button>
                    <Link to={`/bookings/${booking._id}`} className="btn-secondary text-sm py-1.5 px-3">View</Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {listings.length === 0 ? (
              <div className="text-center py-16 card">
                <div className="text-5xl mb-4">🏠</div>
                <h3 className="font-display text-lg font-bold mb-2">No listings yet</h3>
                <Link to="/listings/add" className="btn-primary mt-4">Create First Listing</Link>
              </div>
            ) : listings.map(listing => (
              <div key={listing._id} className="card p-4 flex gap-4 items-center">
                <img src={listing.images?.find(i => i.isPrimary)?.url || listing.images?.[0]?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'}
                  alt="" className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-1">{listing.title}</h3>
                  <p className="text-xs text-gray-500">📍 {listing.location?.city} · {listing.category} · {listing.condition}</p>
                  <p className="text-sm font-medium text-brand-600 mt-0.5">₹{listing.pricing?.monthly?.toLocaleString('en-IN')}/mo</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className={`badge text-xs status-${listing.status}`}>{listing.status}</span>
                  <div className="flex gap-2 mt-2">
                    <Link to={`/listings/${listing._id}`} className="text-xs text-gray-500 hover:text-brand-600">View</Link>
                    <Link to={`/listings/${listing._id}/edit`} className="text-xs text-brand-600 hover:text-brand-700 font-medium">Edit</Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminListings() {
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('pending');

  useEffect(() => {
    adminAPI.getListings({ status: statusFilter, limit: 20 }).then(res => setListings(res.data.data.listings || []));
  }, [statusFilter]);

  const handleStatus = async (id, status) => {
    const reason = status === 'rejected' ? prompt('Rejection reason:') : undefined;
    if (status === 'rejected' && !reason) return;
    try {
      await adminAPI.updateListingStatus(id, { status, reason });
      setListings(prev => prev.filter(l => l._id !== id));
      toast.success(`Listing ${status}`);
    } catch { toast.error('Failed'); }
  };

  const handleFeature = async (id, featured) => {
    try {
      await adminAPI.featureListing(id, { featured: !featured });
      setListings(prev => prev.map(l => l._id === id ? {...l, isFeatured: !featured} : l));
      toast.success(featured ? 'Unfeatured' : 'Featured!');
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <h1 className="font-display text-xl font-bold">Listings</h1>
        <div className="flex gap-2">
          {['pending', 'active', 'rejected', 'suspended'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-all ${statusFilter === s ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{s}</button>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        {listings.map(listing => (
          <div key={listing._id} className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border p-4 flex gap-4">
            <img src={listing.images?.[0]?.url} alt="" className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-sm line-clamp-1">{listing.title}</h3>
                {listing.isFeatured && <span className="badge bg-brand-100 text-brand-700 text-xs">Featured</span>}
                {listing.reportCount > 0 && <span className="badge bg-red-100 text-red-700 text-xs">🚩 {listing.reportCount}</span>}
              </div>
              <p className="text-xs text-gray-500">By {listing.owner?.name} · {listing.location?.city} · ₹{listing.pricing?.monthly}/mo</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => handleFeature(listing._id, listing.isFeatured)}
                className={`text-xs px-2 py-1 rounded-lg ${listing.isFeatured ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600'}`}>
                {listing.isFeatured ? '⭐ Unfeature' : '⭐ Feature'}
              </button>
              {statusFilter === 'pending' && (
                <>
                  <button onClick={() => handleStatus(listing._id, 'active')} className="text-xs px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200">✓ Approve</button>
                  <button onClick={() => handleStatus(listing._id, 'rejected')} className="text-xs px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200">✗ Reject</button>
                </>
              )}
              {statusFilter === 'active' && (
                <button onClick={() => handleStatus(listing._id, 'suspended')} className="text-xs px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg">Suspend</button>
              )}
            </div>
          </div>
        ))}
        {listings.length === 0 && <div className="text-center py-10 text-gray-500">No {statusFilter} listings</div>}
      </div>
    </div>
  );
}

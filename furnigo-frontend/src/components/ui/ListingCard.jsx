import { useState } from 'react';
import { Link } from 'react-router-dom';
import { wishlistAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

const StarIcon = ({ filled }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`w-3.5 h-3.5 ${filled ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 fill-gray-300'}`} viewBox="0 0 24 24">
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

const HeartIcon = ({ filled }) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 transition-colors ${filled ? 'text-red-500 fill-red-500' : 'text-white'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export default function ListingCard({ listing, showDistance = false }) {
  const { isAuthenticated } = useAuthStore();
  const [wishlisted, setWishlisted] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const primaryImage = listing?.images?.find(img => img.isPrimary)?.url || listing?.images?.[0]?.url;

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to add to wishlist'); return; }
    try {
      const res = await wishlistAPI.toggle(listing._id);
      setWishlisted(res.data.data.wishlisted);
      toast.success(res.data.data.wishlisted ? 'Added to wishlist' : 'Removed from wishlist');
    } catch { toast.error('Failed to update wishlist'); }
  };

  const categoryColors = {
    furniture: 'bg-amber-100 text-amber-700',
    appliance: 'bg-blue-100 text-blue-700',
    electronics: 'bg-purple-100 text-purple-700',
    kitchen: 'bg-green-100 text-green-700',
    bedding: 'bg-pink-100 text-pink-700',
    outdoor: 'bg-teal-100 text-teal-700',
  };

  return (
    <Link to={`/listings/${listing._id}`} className="listing-card group block card overflow-hidden hover:shadow-lg transition-all duration-300">
      {/* Image */}
      <div className="relative h-52 overflow-hidden bg-gray-100 dark:bg-gray-800">
        {!imgLoaded && <div className="skeleton absolute inset-0" />}
        <img
          src={primaryImage || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600&q=80'}
          alt={listing.title}
          className={`listing-img w-full h-full object-cover transition-transform duration-500 ${imgLoaded ? 'opacity-100' : 'opacity-0'}`}
          onLoad={() => setImgLoaded(true)}
        />

        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-1.5 flex-wrap">
          {listing.isFeatured && (
            <span className="badge bg-brand-500 text-white text-xs shadow-sm">⭐ Featured</span>
          )}
          <span className={`badge text-xs ${categoryColors[listing.category] || 'bg-gray-100 text-gray-700'}`}>
            {listing.category}
          </span>
        </div>

        {/* Condition badge */}
        <div className="absolute top-3 right-12">
          <span className={`badge text-xs ${listing.condition === 'new' ? 'bg-emerald-100 text-emerald-700' : listing.condition === 'good' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-700'}`}>
            {listing.condition}
          </span>
        </div>

        {/* Wishlist button */}
        <button onClick={handleWishlist}
          className="absolute top-3 right-3 w-8 h-8 bg-black/30 hover:bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center transition-all">
          <HeartIcon filled={wishlisted} />
        </button>

        {/* Distance */}
        {showDistance && listing.distance && (
          <div className="absolute bottom-3 right-3 bg-black/50 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
            📍 {listing.distance < 1 ? `${Math.round(listing.distance * 1000)}m` : `${listing.distance.toFixed(1)}km`}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-1 group-hover:text-brand-600 transition-colors">
          {listing.title}
        </h3>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
          📍 {listing.location?.city}, {listing.location?.state}
        </p>

        {/* Rating */}
        {listing.totalReviews > 0 && (
          <div className="flex items-center gap-1 mt-2">
            {[1, 2, 3, 4, 5].map(s => <StarIcon key={s} filled={s <= Math.round(listing.rating)} />)}
            <span className="text-xs text-gray-500 ml-1">({listing.totalReviews})</span>
          </div>
        )}

        {/* Owner */}
        <div className="flex items-center gap-2 mt-2">
          <img
            src={listing.owner?.avatar || `https://ui-avatars.com/api/?name=${listing.owner?.name}&size=24&background=f97316&color=fff`}
            alt={listing.owner?.name}
            className="w-5 h-5 rounded-full object-cover"
          />
          <span className="text-xs text-gray-500">{listing.owner?.name}</span>
          {listing.owner?.kyc?.status === 'verified' && (
            <span className="text-xs text-green-600">✓ Verified</span>
          )}
        </div>

        {/* Price */}
        <div className="flex items-end justify-between mt-3 pt-3 border-t border-gray-100 dark:border-dark-border">
          <div>
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              ₹{listing.pricing?.monthly?.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-gray-500">/mo</span>
            </div>
            <div className="text-xs text-gray-500">
              + ₹{listing.pricing?.securityDeposit?.toLocaleString('en-IN')} deposit
            </div>
          </div>
          <div className="text-xs text-gray-500">
            ₹{listing.pricing?.daily}/day
          </div>
        </div>
      </div>
    </Link>
  );
}

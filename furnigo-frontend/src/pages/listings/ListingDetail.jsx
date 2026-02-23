import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { listingsAPI, reviewsAPI, wishlistAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

const StarRating = ({ rating, size = 'sm' }) => (
  <div className="flex gap-0.5">
    {[1,2,3,4,5].map(s => (
      <svg key={s} className={`${size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} ${s <= Math.round(rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200 fill-gray-200'}`} viewBox="0 0 24 24">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    ))}
  </div>
);

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [listing, setListing] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [listingRes, reviewsRes] = await Promise.all([
          listingsAPI.getById(id),
          reviewsAPI.getByListing(id),
        ]);
        setListing(listingRes.data.data.listing);
        setReviews(reviewsRes.data.data.reviews || []);
      } catch {
        toast.error('Listing not found');
        navigate('/listings');
      } finally { setLoading(false); }
    };
    fetchData();
  }, [id]);

  const handleWishlist = async () => {
    if (!isAuthenticated) { toast.error('Please login'); return; }
    try {
      const res = await wishlistAPI.toggle(id);
      setWishlisted(res.data.data.wishlisted);
      toast.success(res.data.data.wishlisted ? '❤️ Added to wishlist' : 'Removed from wishlist');
    } catch { toast.error('Failed'); }
  };

  const handleReport = async () => {
    if (!reportReason) { toast.error('Please provide a reason'); return; }
    try {
      await listingsAPI.report(id, { reason: reportReason });
      toast.success('Report submitted');
      setReportOpen(false);
    } catch { toast.error('Failed to report'); }
  };

  if (loading) return (
    <div className="pt-16 max-w-7xl mx-auto px-4 py-8">
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="skeleton h-96 rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-8 w-3/4" />
          <div className="skeleton h-4 w-1/2" />
          <div className="skeleton h-20" />
          <div className="skeleton h-32" />
        </div>
      </div>
    </div>
  );

  if (!listing) return null;

  const isOwner = user?._id === listing.owner?._id;
  const primaryImg = listing.images?.find(i => i.isPrimary)?.url || listing.images?.[0]?.url;

  return (
    <div className="pt-16 min-h-screen bg-white dark:bg-dark-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Link to="/" className="hover:text-gray-700">Home</Link>
          <span>/</span>
          <Link to="/listings" className="hover:text-gray-700">Listings</Link>
          <span>/</span>
          <span className="text-gray-900 dark:text-white capitalize">{listing.category}</span>
          <span>/</span>
          <span className="text-gray-900 dark:text-white line-clamp-1">{listing.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-10">
          {/* Images */}
          <div>
            <div className="relative rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 h-96">
              <img src={listing.images?.[activeImage]?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80'}
                alt={listing.title} className="w-full h-full object-cover" />
              {listing.isFeatured && (
                <div className="absolute top-4 left-4">
                  <span className="badge bg-brand-500 text-white">⭐ Featured</span>
                </div>
              )}
              <button onClick={handleWishlist}
                className="absolute top-4 right-4 w-10 h-10 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" className={`w-5 h-5 ${wishlisted ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>
            {/* Thumbnails */}
            {listing.images?.length > 1 && (
              <div className="flex gap-2 mt-3 overflow-x-auto">
                {listing.images.map((img, i) => (
                  <button key={i} onClick={() => setActiveImage(i)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activeImage === i ? 'border-brand-500' : 'border-gray-200 dark:border-dark-border'}`}>
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex gap-2 mb-2">
                  <span className="badge bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 capitalize">{listing.category}</span>
                  <span className={`badge capitalize ${listing.condition === 'new' ? 'bg-emerald-100 text-emerald-700' : listing.condition === 'good' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{listing.condition}</span>
                </div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{listing.title}</h1>
              </div>
            </div>

            {/* Rating */}
            {listing.totalReviews > 0 && (
              <div className="flex items-center gap-2 mt-2">
                <StarRating rating={listing.rating} size="md" />
                <span className="font-medium text-gray-900 dark:text-white">{listing.rating}</span>
                <span className="text-gray-500 text-sm">({listing.totalReviews} reviews)</span>
              </div>
            )}

            {/* Location */}
            <p className="text-gray-500 text-sm mt-2 flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {listing.location?.address}, {listing.location?.city}, {listing.location?.state}
            </p>

            {/* Pricing */}
            <div className="mt-6 p-4 bg-orange-50 dark:bg-gray-800 rounded-2xl">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-gray-900 dark:text-white">₹{listing.pricing?.daily?.toLocaleString('en-IN')}</div>
                  <div className="text-xs text-gray-500">per day</div>
                </div>
                <div>
                  <div className="text-xl font-bold text-brand-600">₹{listing.pricing?.monthly?.toLocaleString('en-IN')}</div>
                  <div className="text-xs text-gray-500">per month</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-gray-900 dark:text-white">₹{listing.pricing?.securityDeposit?.toLocaleString('en-IN')}</div>
                  <div className="text-xs text-gray-500">deposit</div>
                </div>
              </div>
            </div>

            {/* Owner */}
            <div className="mt-6 flex items-center gap-3 p-4 card">
              <img src={listing.owner?.avatar || `https://ui-avatars.com/api/?name=${listing.owner?.name}&background=f97316&color=fff`}
                alt={listing.owner?.name} className="w-12 h-12 rounded-xl object-cover" />
              <div>
                <div className="font-semibold text-gray-900 dark:text-white">{listing.owner?.name}</div>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  {listing.owner?.kyc?.status === 'verified' && <span className="text-green-600 text-xs font-medium">✓ KYC Verified</span>}
                  {listing.owner?.rating > 0 && <span>⭐ {listing.owner.rating}</span>}
                  <span>📍 {listing.owner?.address?.city}</span>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="mt-6">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">About this item</h3>
              <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">{listing.description}</p>
            </div>

            {/* CTA */}
            <div className="mt-6 flex gap-3">
              {isOwner ? (
                <Link to={`/listings/${id}/edit`} className="btn-primary flex-1 text-center">Edit Listing</Link>
              ) : (
                <>
                  <button onClick={() => isAuthenticated ? navigate(`/book/${id}`) : navigate('/login')}
                    className="btn-primary flex-1">
                    {listing.availability?.isAvailable ? 'Book Now' : 'Currently Unavailable'}
                  </button>
                  <Link to={`/chat?listing=${id}&owner=${listing.owner?._id}`} className="btn-secondary px-4">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </Link>
                </>
              )}
            </div>

            {/* Report */}
            {!isOwner && isAuthenticated && (
              <button onClick={() => setReportOpen(true)} className="mt-3 text-xs text-gray-400 hover:text-red-500 transition-colors">
                🚩 Report this listing
              </button>
            )}
          </div>
        </div>

        {/* Reviews */}
        <div className="mt-12">
          <h2 className="section-title mb-6">Reviews {reviews.length > 0 && `(${reviews.length})`}</h2>
          {reviews.length === 0 ? (
            <div className="card p-8 text-center text-gray-500">No reviews yet</div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {reviews.map(review => (
                <div key={review._id} className="card p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <img src={review.reviewer?.avatar || `https://ui-avatars.com/api/?name=${review.reviewer?.name}`} alt="" className="w-9 h-9 rounded-full" />
                    <div>
                      <div className="font-medium text-sm text-gray-900 dark:text-white">{review.reviewer?.name}</div>
                      <StarRating rating={review.rating} />
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Report modal */}
      {reportOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md animate-slide-up">
            <h3 className="font-display font-bold text-lg mb-4">Report Listing</h3>
            <textarea value={reportReason} onChange={e => setReportReason(e.target.value)}
              placeholder="Describe why you're reporting this listing..."
              className="input-field h-24 resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setReportOpen(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleReport} className="btn-primary flex-1">Submit Report</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

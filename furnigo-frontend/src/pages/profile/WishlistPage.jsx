import { useState, useEffect } from 'react';
import { wishlistAPI } from '../../services/api';
import ListingCard from '../../components/ui/ListingCard';

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    wishlistAPI.get().then(res => setWishlist(res.data.data.wishlist || [])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="font-display text-2xl font-bold mb-6">❤️ My Wishlist</h1>
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-72 rounded-2xl" />)}</div>
        ) : wishlist.length === 0 ? (
          <div className="card p-12 text-center"><div className="text-5xl mb-4">💔</div><p className="text-gray-500">Your wishlist is empty</p></div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map(listing => <ListingCard key={listing._id} listing={listing} />)}
          </div>
        )}
      </div>
    </div>
  );
}

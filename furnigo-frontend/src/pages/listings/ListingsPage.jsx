import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { listingsAPI } from '../../services/api';
import ListingCard from '../../components/ui/ListingCard';

const categories = ['furniture', 'appliance', 'electronics', 'kitchen', 'bedding', 'outdoor', 'other'];
const conditions = ['new', 'good', 'used'];
const distances = [{ val: '5', label: '5 km' }, { val: '10', label: '10 km' }, { val: '20', label: '20 km' }, { val: '50', label: '50 km' }];
const sortOptions = [
  { val: 'newest', label: 'Newest First' },
  { val: 'price_low', label: 'Price: Low to High' },
  { val: 'price_high', label: 'Price: High to Low' },
  { val: 'rating', label: 'Top Rated' },
  { val: 'popular', label: 'Most Popular' },
];

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [userLocation, setUserLocation] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    condition: '',
    minPrice: '',
    maxPrice: '',
    sort: 'newest',
    distance: '10',
    search: searchParams.get('search') || '',
    featured: searchParams.get('featured') || '',
  });

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, ...filters };
      if (!params.category) delete params.category;
      if (!params.condition) delete params.condition;
      if (!params.minPrice) delete params.minPrice;
      if (!params.maxPrice) delete params.maxPrice;
      if (!params.search) delete params.search;
      if (!params.featured) delete params.featured;
      if (userLocation) { params.lat = userLocation.lat; params.lng = userLocation.lng; }

      const res = await listingsAPI.getAll(params);
      setListings(res.data.data.listings || []);
      setTotal(res.data.data.total || 0);
    } catch { setListings([]); }
    finally { setLoading(false); }
  }, [filters, page, userLocation]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const detectLocation = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setUserLocation({ lat: coords.latitude, lng: coords.longitude }),
      () => {}
    );
  };

  const updateFilter = (key, val) => {
    setFilters(f => ({...f, [key]: val}));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ category: '', condition: '', minPrice: '', maxPrice: '', sort: 'newest', distance: '10', search: '', featured: '' });
    setPage(1);
  };

  const hasActiveFilters = filters.category || filters.condition || filters.minPrice || filters.maxPrice || filters.search;

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      {/* Search header */}
      <div className="bg-white dark:bg-dark-bg border-b border-gray-100 dark:border-dark-border sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex gap-3 items-center">
          <div className="flex-1 relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input type="text" placeholder="Search listings..." value={filters.search}
              onChange={e => updateFilter('search', e.target.value)}
              className="input-field pl-9 py-2 text-sm" />
          </div>

          <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)}
            className="input-field py-2 text-sm w-auto min-w-[140px]">
            {sortOptions.map(o => <option key={o.val} value={o.val}>{o.label}</option>)}
          </select>

          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all ${hasActiveFilters ? 'bg-brand-50 border-brand-300 text-brand-600' : 'border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 hover:bg-gray-50'}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
            </svg>
            Filters {hasActiveFilters && <span className="w-2 h-2 bg-brand-500 rounded-full" />}
          </button>

          <button onClick={detectLocation} title="Use my location"
            className={`p-2 rounded-xl border transition-all ${userLocation ? 'bg-green-50 border-green-200 text-green-600' : 'border-gray-200 dark:border-dark-border text-gray-500 hover:bg-gray-50'}`}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
          </button>
        </div>

        {/* Expanded filters */}
        {filtersOpen && (
          <div className="border-t border-gray-100 dark:border-dark-border bg-white dark:bg-dark-bg px-4 py-4">
            <div className="max-w-7xl mx-auto grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Category</label>
                <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className="input-field py-1.5 text-sm">
                  <option value="">All Categories</option>
                  {categories.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>

              {/* Condition */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Condition</label>
                <select value={filters.condition} onChange={e => updateFilter('condition', e.target.value)} className="input-field py-1.5 text-sm">
                  <option value="">Any Condition</option>
                  {conditions.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>

              {/* Price range */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Min Price (₹/mo)</label>
                <input type="number" placeholder="0" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} className="input-field py-1.5 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Max Price (₹/mo)</label>
                <input type="number" placeholder="50000" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} className="input-field py-1.5 text-sm" />
              </div>

              {/* Distance */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">Distance</label>
                <select value={filters.distance} onChange={e => updateFilter('distance', e.target.value)} className="input-field py-1.5 text-sm" disabled={!userLocation}>
                  {distances.map(d => <option key={d.val} value={d.val}>{d.label}</option>)}
                </select>
                {!userLocation && <p className="text-xs text-gray-400 mt-1">Enable location first</p>}
              </div>

              {/* Clear */}
              <div className="flex items-end">
                <button onClick={clearFilters} className="btn-secondary text-sm py-1.5 w-full">Clear All</button>
              </div>
            </div>
          </div>
        )}

        {/* Category pills */}
        <div className="flex gap-2 px-4 py-2 overflow-x-auto scrollbar-hide border-t border-gray-100 dark:border-dark-border">
          <button onClick={() => updateFilter('category', '')}
            className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium transition-all ${!filters.category ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
            All
          </button>
          {categories.map(c => (
            <button key={c} onClick={() => updateFilter('category', c)}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-xs font-medium capitalize transition-all ${filters.category === c ? 'bg-brand-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'}`}>
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-gray-500">
            {loading ? 'Loading...' : `${total.toLocaleString()} listing${total !== 1 ? 's' : ''} found`}
            {userLocation && <span className="ml-2 text-green-600 text-xs">📍 Near you</span>}
          </p>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-52" />
                <div className="p-4 space-y-3">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                  <div className="skeleton h-4 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : listings.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="font-display text-xl font-bold text-gray-900 dark:text-white mb-2">No listings found</h3>
            <p className="text-gray-500 mb-6">Try adjusting your filters or search query</p>
            <button onClick={clearFilters} className="btn-primary">Clear filters</button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {listings.map(listing => <ListingCard key={listing._id} listing={listing} showDistance={!!userLocation} />)}
            </div>

            {/* Pagination */}
            {total > 12 && (
              <div className="flex justify-center mt-8 gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                  className="btn-secondary py-2 px-4 text-sm disabled:opacity-50">← Prev</button>
                <span className="flex items-center px-4 text-sm text-gray-600 dark:text-gray-400">
                  Page {page} of {Math.ceil(total / 12)}
                </span>
                <button onClick={() => setPage(p => p+1)} disabled={page >= Math.ceil(total / 12)}
                  className="btn-secondary py-2 px-4 text-sm disabled:opacity-50">Next →</button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

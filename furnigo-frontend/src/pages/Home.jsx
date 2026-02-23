import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { listingsAPI } from '../services/api';
import ListingCard from '../components/ui/ListingCard';

const categories = [
  { id: 'furniture', label: 'Furniture', icon: '🛋️', desc: 'Sofas, beds, tables' },
  { id: 'appliance', label: 'Appliances', icon: '🧺', desc: 'Washing machines, AC' },
  { id: 'electronics', label: 'Electronics', icon: '📺', desc: 'TVs, speakers' },
  { id: 'kitchen', label: 'Kitchen', icon: '🍳', desc: 'Cookware, appliances' },
  { id: 'bedding', label: 'Bedding', icon: '🛏️', desc: 'Mattresses, pillows' },
  { id: 'outdoor', label: 'Outdoor', icon: '🪑', desc: 'Garden furniture' },
];

const features = [
  { icon: '🔒', title: 'KYC Verified', desc: 'All users are identity-verified for safe transactions' },
  { icon: '💳', title: 'Secure Payments', desc: 'Pay safely via Razorpay with deposit protection' },
  { icon: '⭐', title: 'Trusted Reviews', desc: 'Real ratings from verified renters and owners' },
  { icon: '📍', title: 'Hyper-Local', desc: 'Find items within 5km, 10km or 20km of you' },
];

const stats = [
  { value: '50K+', label: 'Happy Renters' },
  { value: '12K+', label: 'Items Listed' },
  { value: '₹2Cr+', label: 'Saved by Renters' },
  { value: '4.8★', label: 'Average Rating' },
];

export default function Home() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [featuredListings, setFeaturedListings] = useState([]);
  const [recentListings, setRecentListings] = useState([]);
  const [location, setLocation] = useState({ lat: null, lng: null });
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    // Fetch featured
    listingsAPI.getAll({ featured: true, limit: 4 }).then(res => {
      setFeaturedListings(res.data.data.listings || []);
    }).catch(() => {});
    // Fetch recent
    listingsAPI.getAll({ sort: 'newest', limit: 8 }).then(res => {
      setRecentListings(res.data.data.listings || []);
    }).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (location.lat) { params.set('lat', location.lat); params.set('lng', location.lng); }
    navigate(`/listings?${params.toString()}`);
  };

  const detectLocation = () => {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocation({ lat: coords.latitude, lng: coords.longitude }); setLocating(false); },
      () => setLocating(false)
    );
  };

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-gray-900 dark:via-dark-bg dark:to-gray-900">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 right-0 w-96 h-96 bg-brand-100 dark:bg-brand-900/20 rounded-full blur-3xl opacity-50" />
          <div className="absolute bottom-20 left-0 w-72 h-72 bg-amber-100 dark:bg-amber-900/20 rounded-full blur-3xl opacity-40" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-orange-50 dark:bg-orange-900/10 rounded-full blur-3xl opacity-30" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left content */}
            <div className="animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 px-4 py-2 rounded-full text-sm font-medium mb-6">
                <span className="w-2 h-2 bg-brand-500 rounded-full animate-pulse" />
                India's #1 P2P Rental Marketplace
              </div>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
                Rent Furniture &
                <span className="block text-brand-500">Appliances</span>
                <span className="block text-3xl sm:text-4xl text-gray-600 dark:text-gray-400 font-normal mt-1">from People Near You</span>
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-8 max-w-lg leading-relaxed">
                Skip the showroom. Rent a sofa, TV, fridge, or washing machine from verified owners in your neighborhood. Affordable. Trusted. Delivered.
              </p>

              {/* Search bar */}
              <form onSubmit={handleSearch} className="glass-card p-2 flex gap-2 max-w-xl shadow-xl">
                <div className="flex-1 flex items-center gap-2 px-3">
                  <svg className="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search sofa, fridge, TV..."
                    className="flex-1 bg-transparent py-2 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none text-sm" />
                </div>
                <button type="button" onClick={detectLocation}
                  className={`p-2.5 rounded-xl ${location.lat ? 'text-brand-600 bg-brand-50' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800'} transition-colors`}
                  title="Use my location">
                  {locating ? (
                    <div className="w-5 h-5 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  )}
                </button>
                <button type="submit" className="btn-primary py-2 px-5 text-sm rounded-xl">
                  Search
                </button>
              </form>

              {/* Popular tags */}
              <div className="flex flex-wrap gap-2 mt-4">
                {['Sofa', 'Refrigerator', 'Washing Machine', 'Bed', 'TV', 'AC'].map(tag => (
                  <button key={tag} onClick={() => { setSearch(tag); navigate(`/listings?search=${tag}`); }}
                    className="text-xs px-3 py-1.5 bg-white dark:bg-dark-card rounded-full border border-gray-200 dark:border-dark-border text-gray-600 dark:text-gray-400 hover:border-brand-300 hover:text-brand-600 transition-all">
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Right - hero image grid */}
            <div className="hidden lg:grid grid-cols-2 gap-4 animate-slide-up">
              {[
                'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80',
                'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=400&q=80',
                'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=400&q=80',
                'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&q=80',
              ].map((src, i) => (
                <div key={i} className={`rounded-2xl overflow-hidden shadow-lg ${i === 0 ? 'col-span-2 h-48' : 'h-36'}`}>
                  <img src={src} alt="Rental item" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6">
            {stats.map((stat, i) => (
              <div key={i} className="text-center animate-slide-up" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="font-display text-2xl sm:text-3xl font-bold text-brand-500">{stat.value}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">Browse by Category</h2>
          <p className="text-gray-500 mt-2">Find exactly what you need</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link key={cat.id} to={`/listings?category=${cat.id}`}
              className="group card p-5 text-center hover:border-brand-200 hover:shadow-md transition-all duration-300 cursor-pointer">
              <div className="text-4xl mb-3 group-hover:scale-110 transition-transform duration-300">{cat.icon}</div>
              <div className="font-semibold text-sm text-gray-900 dark:text-white">{cat.label}</div>
              <div className="text-xs text-gray-500 mt-1">{cat.desc}</div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <section className="bg-orange-50 dark:bg-gray-900/50 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="section-title">⭐ Featured Listings</h2>
                <p className="text-gray-500 mt-1">Top-rated items near you</p>
              </div>
              <Link to="/listings?featured=true" className="btn-secondary text-sm py-2">View all</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredListings.map(listing => <ListingCard key={listing._id} listing={listing} />)}
            </div>
          </div>
        </section>
      )}

      {/* Recent Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="section-title">Recently Listed</h2>
            <p className="text-gray-500 mt-1">Fresh items added just for you</p>
          </div>
          <Link to="/listings" className="btn-secondary text-sm py-2">View all</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentListings.length > 0 ? (
            recentListings.map(listing => <ListingCard key={listing._id} listing={listing} />)
          ) : (
            // Placeholder cards
            [...Array(4)].map((_, i) => (
              <div key={i} className="card overflow-hidden">
                <div className="skeleton h-52" />
                <div className="p-4 space-y-3">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                  <div className="skeleton h-4 w-1/3" />
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-900 dark:bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl font-bold mb-3">How FurniGo Works</h2>
            <p className="text-gray-400">Rent in 4 easy steps</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { step: '01', icon: '🔍', title: 'Search & Filter', desc: 'Find items near you by category, price, and distance' },
              { step: '02', icon: '📅', title: 'Select Duration', desc: 'Choose daily, monthly, or long-term rental plans' },
              { step: '03', icon: '💳', title: 'Pay Securely', desc: 'Pay rent + deposit via Razorpay. 100% safe.' },
              { step: '04', icon: '🚚', title: 'Get Delivered', desc: 'Track delivery and enjoy your rental at home' },
            ].map((step, i) => (
              <div key={i} className="relative">
                {i < 3 && <div className="hidden lg:block absolute top-6 left-full w-full h-0.5 bg-gray-700 z-0" />}
                <div className="relative z-10">
                  <div className="text-5xl mb-4">{step.icon}</div>
                  <div className="text-brand-400 font-mono text-sm font-bold mb-2">{step.step}</div>
                  <h3 className="font-display text-lg font-semibold mb-2">{step.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="section-title">Why Choose FurniGo?</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f, i) => (
            <div key={i} className="card p-6 hover:shadow-md transition-shadow">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-br from-brand-500 to-brand-700 py-16 text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold mb-4">Have furniture lying around?</h2>
          <p className="text-brand-100 mb-8 text-lg">List your items and start earning passive income today. It's free to list!</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-brand-600 font-bold px-8 py-3 rounded-xl hover:bg-brand-50 transition-colors shadow-lg">
              Start Earning →
            </Link>
            <Link to="/listings" className="border-2 border-white/50 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors">
              Browse Items
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

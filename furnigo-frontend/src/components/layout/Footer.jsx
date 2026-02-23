// Footer.jsx
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-400 py-12 mt-16">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-400 to-brand-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-display font-bold text-sm">F</span>
            </div>
            <span className="font-display font-bold text-xl text-white">Furni<span className="text-brand-400">Go</span></span>
          </div>
          <p className="text-sm leading-relaxed">Your trusted peer-to-peer marketplace for renting furniture and home appliances.</p>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/listings" className="hover:text-white transition-colors">Browse Listings</Link></li>
            <li><Link to="/listings/add" className="hover:text-white transition-colors">List Your Item</Link></li>
            <li><Link to="/register" className="hover:text-white transition-colors">Sign Up</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Categories</h4>
          <ul className="space-y-2 text-sm">
            {['Furniture', 'Appliances', 'Electronics', 'Bedding', 'Kitchen', 'Outdoor'].map(c => (
              <li key={c}><Link to={`/listings?category=${c.toLowerCase()}`} className="hover:text-white transition-colors">{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="text-white font-semibold mb-4">Support</h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#" className="hover:text-white transition-colors">Help Center</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Safety Tips</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 mt-8 pt-8 border-t border-gray-800 text-center text-sm">
        <p>© 2024 FurniGo. All rights reserved. Made with ❤️ in India.</p>
      </div>
    </footer>
  );
}

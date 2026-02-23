import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { listingsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const categories = ['furniture', 'appliance', 'electronics', 'kitchen', 'bedding', 'outdoor', 'other'];
const conditions = ['new', 'good', 'used'];
const subcategories = {
  furniture: ['sofa', 'bed', 'table', 'chair', 'wardrobe', 'bookshelf', 'dining table'],
  appliance: ['washing machine', 'refrigerator', 'air conditioner', 'microwave', 'geyser'],
  electronics: ['tv', 'laptop', 'speakers', 'projector'],
  kitchen: ['cookware', 'mixer', 'induction', 'chimney'],
  bedding: ['mattress', 'pillow', 'bedsheet', 'blanket'],
  outdoor: ['garden chair', 'bbq grill', 'tent'],
};

export default function AddListing() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', category: '', subcategory: '', condition: 'good',
    dailyPrice: '', weeklyPrice: '', monthlyPrice: '', securityDeposit: '',
    address: '', city: '', state: '', pincode: '',
    lat: '', lng: '', tags: '', minimumDuration: '1', maximumDuration: '365',
  });

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if (files.length + images.length > 15) { toast.error('Max 15 images'); return; }
    const newImages = files.map(file => ({ file, preview: URL.createObjectURL(file) }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const detectLocation = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { update('lat', coords.latitude); update('lng', coords.longitude); toast.success('Location detected!'); },
      () => toast.error('Failed to detect location')
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length < 5) { toast.error('Upload at least 5 images'); return; }
    if (!form.category) { toast.error('Select a category'); return; }

    setLoading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v) formData.append(k, v); });
      images.forEach(img => formData.append('images', img.file));

      const res = await listingsAPI.create(formData);
      toast.success('Listing created! Awaiting admin approval.');
      navigate(`/listings/${res.data.data.listing._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally { setLoading(false); }
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">List Your Item</h1>
          <p className="text-gray-500 mt-1">Fill in the details to start earning</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-1">Photos <span className="text-red-500">*</span></h2>
            <p className="text-sm text-gray-500 mb-4">Upload at least 5 photos. First photo will be the cover.</p>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
              {images.map((img, i) => (
                <div key={i} className="relative aspect-square rounded-xl overflow-hidden border-2 border-gray-200 dark:border-dark-border group">
                  <img src={img.preview} alt="" className="w-full h-full object-cover" />
                  {i === 0 && <span className="absolute top-1 left-1 badge bg-brand-500 text-white text-xs">Cover</span>}
                  <button type="button" onClick={() => removeImage(i)}
                    className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">✕</button>
                </div>
              ))}

              {images.length < 15 && (
                <button type="button" onClick={() => fileRef.current.click()}
                  className="aspect-square border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-brand-400 hover:text-brand-500 transition-colors">
                  <span className="text-2xl">+</span>
                  <span className="text-xs mt-1">Add photo</span>
                </button>
              )}
            </div>

            <input ref={fileRef} type="file" multiple accept="image/*" onChange={handleImages} className="hidden" />
            <p className="text-xs text-gray-400 mt-3">{images.length}/15 photos added {images.length < 5 && `(need ${5 - images.length} more)`}</p>
          </div>

          {/* Basic Info */}
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Item Details</h2>
            <input type="text" placeholder="Item title (e.g., 'Brand new Samsung 55-inch 4K TV')"
              value={form.title} onChange={e => update('title', e.target.value)} className="input-field" required maxLength={100} />

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Category *</label>
                <select value={form.category} onChange={e => { update('category', e.target.value); update('subcategory', ''); }} className="input-field" required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Subcategory</label>
                <select value={form.subcategory} onChange={e => update('subcategory', e.target.value)} className="input-field" disabled={!form.category}>
                  <option value="">Select subcategory</option>
                  {(subcategories[form.category] || []).map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Condition *</label>
              <div className="flex gap-3">
                {conditions.map(c => (
                  <label key={c} className={`cursor-pointer flex-1 border-2 rounded-xl p-3 text-center transition-all ${form.condition === c ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-dark-border'}`}>
                    <input type="radio" name="condition" value={c} checked={form.condition === c} onChange={e => update('condition', e.target.value)} className="sr-only" />
                    <div className="text-sm font-medium capitalize">{c === 'new' ? '🆕 New' : c === 'good' ? '✅ Good' : '♻️ Used'}</div>
                  </label>
                ))}
              </div>
            </div>

            <textarea placeholder="Describe your item — brand, model, features, any wear and tear..."
              value={form.description} onChange={e => update('description', e.target.value)}
              className="input-field h-28 resize-none" required maxLength={2000} />

            <input type="text" placeholder="Tags (comma-separated): sofa, wooden, 3-seater"
              value={form.tags} onChange={e => update('tags', e.target.value)} className="input-field" />
          </div>

          {/* Pricing */}
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Pricing</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Daily Rate (₹) *</label>
                <input type="number" placeholder="0" min="0" value={form.dailyPrice} onChange={e => update('dailyPrice', e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Weekly Rate (₹)</label>
                <input type="number" placeholder="Auto-calculated" min="0" value={form.weeklyPrice} onChange={e => update('weeklyPrice', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Monthly Rate (₹) *</label>
                <input type="number" placeholder="0" min="0" value={form.monthlyPrice} onChange={e => update('monthlyPrice', e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Security Deposit (₹) *</label>
                <input type="number" placeholder="0" min="0" value={form.securityDeposit} onChange={e => update('securityDeposit', e.target.value)} className="input-field" required />
              </div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3 text-sm text-blue-700 dark:text-blue-400">
              💡 FurniGo charges 10% commission per booking. You earn the remaining 90%.
            </div>
          </div>

          {/* Location */}
          <div className="card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-white">Location</h2>
              <button type="button" onClick={detectLocation}
                className="text-sm text-brand-600 flex items-center gap-1 hover:text-brand-700">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                Auto-detect
              </button>
            </div>
            <input type="text" placeholder="Street address" value={form.address} onChange={e => update('address', e.target.value)} className="input-field" required />
            <div className="grid grid-cols-3 gap-4">
              <input type="text" placeholder="City" value={form.city} onChange={e => update('city', e.target.value)} className="input-field" required />
              <input type="text" placeholder="State" value={form.state} onChange={e => update('state', e.target.value)} className="input-field" required />
              <input type="text" placeholder="Pincode" value={form.pincode} onChange={e => update('pincode', e.target.value)} className="input-field" />
            </div>
            {form.lat && <p className="text-xs text-green-600">✓ Location coordinates captured: {parseFloat(form.lat).toFixed(4)}, {parseFloat(form.lng).toFixed(4)}</p>}
          </div>

          {/* Duration */}
          <div className="card p-6">
            <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Rental Duration</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Minimum (days)</label>
                <input type="number" min="1" value={form.minimumDuration} onChange={e => update('minimumDuration', e.target.value)} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Maximum (days)</label>
                <input type="number" min="1" value={form.maximumDuration} onChange={e => update('maximumDuration', e.target.value)} className="input-field" />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading || images.length < 5} className="btn-primary w-full py-4 text-base disabled:opacity-50">
            {loading ? 'Creating listing...' : 'Create Listing →'}
          </button>
        </form>
      </div>
    </div>
  );
}

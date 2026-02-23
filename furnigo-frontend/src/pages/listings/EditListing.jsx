// EditListing.jsx - reuse AddListing with prefilled data
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingsAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function EditListing() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({});

  useEffect(() => {
    listingsAPI.getById(id).then(res => {
      const l = res.data.data.listing;
      setListing(l);
      setForm({
        title: l.title, description: l.description,
        dailyPrice: l.pricing.daily, monthlyPrice: l.pricing.monthly,
        securityDeposit: l.pricing.securityDeposit,
        city: l.location.city, state: l.location.state,
        'availability.isAvailable': l.availability.isAvailable,
      });
      setLoading(false);
    }).catch(() => { toast.error('Not found'); navigate('/dashboard/owner'); });
  }, [id]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await listingsAPI.update(id, form);
      toast.success('Listing updated!');
      navigate(`/listings/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  if (loading) return <div className="pt-20 text-center"><div className="inline-block w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="font-display text-2xl font-bold mb-6">Edit Listing</h1>
        <form onSubmit={handleSave} className="space-y-4 card p-6">
          <input type="text" value={form.title || ''} onChange={e => setForm(f => ({...f, title: e.target.value}))} className="input-field" placeholder="Title" />
          <textarea value={form.description || ''} onChange={e => setForm(f => ({...f, description: e.target.value}))} className="input-field h-28 resize-none" placeholder="Description" />
          <div className="grid grid-cols-3 gap-4">
            <div><label className="text-xs text-gray-500 mb-1 block">Daily (₹)</label><input type="number" value={form.dailyPrice || ''} onChange={e => setForm(f => ({...f, dailyPrice: e.target.value}))} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Monthly (₹)</label><input type="number" value={form.monthlyPrice || ''} onChange={e => setForm(f => ({...f, monthlyPrice: e.target.value}))} className="input-field" /></div>
            <div><label className="text-xs text-gray-500 mb-1 block">Deposit (₹)</label><input type="number" value={form.securityDeposit || ''} onChange={e => setForm(f => ({...f, securityDeposit: e.target.value}))} className="input-field" /></div>
          </div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form['availability.isAvailable'] ?? true} onChange={e => setForm(f => ({...f, 'availability.isAvailable': e.target.checked}))} className="w-4 h-4 rounded" />
            <span className="text-sm font-medium">Available for rental</span>
          </label>
          <button type="submit" disabled={saving} className="btn-primary w-full">{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </div>
    </div>
  );
}

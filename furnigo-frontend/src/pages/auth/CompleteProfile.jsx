import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

export default function CompleteProfile() {
  const navigate = useNavigate();
  const { updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: '', email: '', role: 'renter', city: '', state: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.completeProfile(form);
      updateUser(res.data.data.user);
      toast.success('Profile completed!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg p-4">
      <div className="w-full max-w-md">
        <h1 className="font-display text-2xl font-bold text-center text-gray-900 dark:text-white mb-6">Complete Your Profile</h1>
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <input type="text" placeholder="Full name" value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))} className="input-field" required />
          <input type="email" placeholder="Email (optional)" value={form.email} onChange={e => setForm(f => ({...f, email: e.target.value}))} className="input-field" />
          <input type="text" placeholder="City" value={form.city} onChange={e => setForm(f => ({...f, city: e.target.value}))} className="input-field" required />
          <input type="text" placeholder="State" value={form.state} onChange={e => setForm(f => ({...f, state: e.target.value}))} className="input-field" required />
          <div className="grid grid-cols-2 gap-3">
            {['renter', 'owner'].map(r => (
              <label key={r} className={`cursor-pointer border-2 rounded-xl p-3 transition-all ${form.role === r ? 'border-brand-500 bg-brand-50' : 'border-gray-200'}`}>
                <input type="radio" name="role" value={r} checked={form.role === r} onChange={e => setForm(f => ({...f, role: e.target.value}))} className="sr-only" />
                <div className="font-medium text-sm capitalize">{r}</div>
              </label>
            ))}
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? 'Saving...' : 'Complete Profile'}</button>
        </form>
      </div>
    </div>
  );
}

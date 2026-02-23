import { useState } from 'react';
import { useAuthStore } from '../../context/store';
import { userAPI } from '../../services/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', email: user?.email || '', city: user?.address?.city || '', state: user?.address?.state || '' });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await userAPI.updateProfile(form);
      updateUser(res.data.data.user);
      toast.success('Profile updated!');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="font-display text-2xl font-bold mb-6">My Profile</h1>
        <div className="card p-6 mb-6">
          <div className="flex items-center gap-5 mb-6 pb-6 border-b border-gray-100 dark:border-dark-border">
            <img src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&size=80&background=f97316&color=fff`}
              alt={user?.name} className="w-20 h-20 rounded-2xl object-cover" />
            <div>
              <h2 className="font-display text-xl font-bold">{user?.name}</h2>
              <p className="text-gray-500 text-sm">{user?.email || user?.phone}</p>
              <div className="flex gap-2 mt-2">
                <span className="badge bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 capitalize">{user?.role}</span>
                <span className={`badge ${user?.kyc?.status === 'verified' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                  KYC: {user?.kyc?.status || 'pending'}
                </span>
              </div>
            </div>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Full Name</label>
                <input value={form.name} onChange={e => setForm(f=>({...f, name: e.target.value}))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Email</label>
                <input type="email" value={form.email} onChange={e => setForm(f=>({...f, email: e.target.value}))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">City</label>
                <input value={form.city} onChange={e => setForm(f=>({...f, city: e.target.value}))} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">State</label>
                <input value={form.state} onChange={e => setForm(f=>({...f, state: e.target.value}))} className="input-field" />
              </div>
            </div>
            <button type="submit" disabled={saving} className="btn-primary">{saving ? 'Saving...' : 'Save Changes'}</button>
          </form>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Link to="/kyc" className="card p-5 hover:shadow-md transition-shadow">
            <div className="text-2xl mb-2">🪪</div>
            <div className="font-semibold">KYC Verification</div>
            <div className={`text-xs mt-1 ${user?.kyc?.status === 'verified' ? 'text-green-600' : 'text-yellow-600'}`}>{user?.kyc?.status || 'Not submitted'}</div>
          </Link>
          <Link to="/wishlist" className="card p-5 hover:shadow-md transition-shadow">
            <div className="text-2xl mb-2">❤️</div>
            <div className="font-semibold">Wishlist</div>
            <div className="text-xs text-gray-500 mt-1">Saved items</div>
          </Link>
        </div>
      </div>
    </div>
  );
}

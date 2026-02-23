// Register.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'renter' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to FurniGo 🎉');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-dark-bg p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">F</span>
            </div>
            <span className="font-display font-bold text-2xl text-gray-900 dark:text-white">FurniGo</span>
          </Link>
          <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Create your account</h1>
          <p className="text-gray-500 mt-1 text-sm">Join 50,000+ users on FurniGo</p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          <input type="text" placeholder="Full name" value={form.name}
            onChange={e => setForm(f => ({...f, name: e.target.value}))} className="input-field" required />
          <input type="email" placeholder="Email address" value={form.email}
            onChange={e => setForm(f => ({...f, email: e.target.value}))} className="input-field" required />
          <input type="password" placeholder="Create password (min 8 chars)" value={form.password}
            onChange={e => setForm(f => ({...f, password: e.target.value}))} className="input-field" minLength={8} required />

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">I want to...</label>
            <div className="grid grid-cols-2 gap-3">
              {[{ val: 'renter', label: '🛋️ Rent Items', desc: 'Find & rent' }, { val: 'owner', label: '💰 List Items', desc: 'Earn money' }].map(opt => (
                <label key={opt.val} className={`cursor-pointer border-2 rounded-xl p-3 transition-all ${form.role === opt.val ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-dark-border'}`}>
                  <input type="radio" name="role" value={opt.val} checked={form.role === opt.val}
                    onChange={e => setForm(f => ({...f, role: e.target.value}))} className="sr-only" />
                  <div className="font-medium text-sm text-gray-900 dark:text-white">{opt.label}</div>
                  <div className="text-xs text-gray-500">{opt.desc}</div>
                </label>
              ))}
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p className="text-xs text-gray-500 text-center">By signing up, you agree to our Terms & Privacy Policy</p>
        </form>

        <p className="text-center text-sm text-gray-500 mt-4">
          Already have an account? <Link to="/login" className="text-brand-500 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

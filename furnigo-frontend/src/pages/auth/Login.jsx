// Login.jsx
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../context/store';
import { signInWithGoogle, sendOTP } from '../../services/firebase';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login, loginWithGoogle, loginWithFirebase } = useAuthStore();
  const [mode, setMode] = useState('email'); // email | phone
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', phone: '' });
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otp, setOtp] = useState('');

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email: form.email, password: form.password });
      toast.success('Welcome back!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally { setLoading(false); }
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const phone = form.phone.startsWith('+') ? form.phone : `+91${form.phone}`;
      const result = await sendOTP(phone);
      setConfirmationResult(result);
      setOtpSent(true);
      toast.success('OTP sent!');
    } catch (err) {
      toast.error('Failed to send OTP. Check your number.');
    } finally { setLoading(false); }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await confirmationResult.confirm(otp);
      const idToken = await result.user.getIdToken();
      await loginWithFirebase({ idToken });
      toast.success('Logged in!');
      navigate('/');
    } catch {
      toast.error('Invalid OTP');
    } finally { setLoading(false); }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await signInWithGoogle();
      const idToken = await result.user.getIdToken();
      await loginWithGoogle({ idToken });
      toast.success('Logged in with Google!');
      navigate('/');
    } catch { toast.error('Google login failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-brand-500 to-brand-700 text-white p-12 flex-col justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <span className="font-display font-bold text-xl">F</span>
          </div>
          <span className="font-display text-2xl font-bold">FurniGo</span>
        </Link>
        <div>
          <h1 className="font-display text-4xl font-bold mb-4 leading-tight">Rent anything.<br />Anywhere. Anytime.</h1>
          <p className="text-brand-100 text-lg">Join thousands of people renting furniture and appliances from their neighbors.</p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {['50K+ Renters', '12K+ Items', '4.8★ Rating', '₹2Cr+ Saved'].map(stat => (
            <div key={stat} className="bg-white/10 rounded-xl p-3 text-sm font-medium">{stat}</div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-8 bg-white dark:bg-dark-bg">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <Link to="/" className="lg:hidden inline-flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold">F</span>
              </div>
              <span className="font-display font-bold text-xl">FurniGo</span>
            </Link>
            <h2 className="font-display text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h2>
            <p className="text-gray-500 mt-1 text-sm">Sign in to your account</p>
          </div>

          {/* Google Login */}
          <button onClick={handleGoogleLogin} disabled={loading}
            className="w-full flex items-center justify-center gap-3 border border-gray-200 dark:border-dark-border rounded-xl py-3 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors mb-4">
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-200 dark:bg-dark-border" />
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200 dark:bg-dark-border" />
          </div>

          {/* Mode toggle */}
          <div className="flex bg-gray-100 dark:bg-dark-card rounded-xl p-1 mb-5">
            {['email', 'phone'].map(m => (
              <button key={m} onClick={() => setMode(m)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${mode === m ? 'bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white' : 'text-gray-500'}`}>
                {m === 'email' ? '✉️ Email' : '📱 Phone OTP'}
              </button>
            ))}
          </div>

          {mode === 'email' ? (
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <input type="email" placeholder="Email address" value={form.email}
                onChange={e => setForm(f => ({...f, email: e.target.value}))}
                className="input-field" required />
              <input type="password" placeholder="Password" value={form.password}
                onChange={e => setForm(f => ({...f, password: e.target.value}))}
                className="input-field" required />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          ) : !otpSent ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="flex gap-2">
                <span className="input-field w-16 flex items-center justify-center text-gray-600 dark:text-gray-400 text-sm font-medium">+91</span>
                <input type="tel" placeholder="10-digit mobile number" value={form.phone}
                  onChange={e => setForm(f => ({...f, phone: e.target.value}))}
                  className="input-field flex-1" maxLength={10} required />
              </div>
              <div id="recaptcha-container" />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Sending...' : 'Send OTP'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">OTP sent to +91{form.phone}</p>
              <input type="text" placeholder="Enter 6-digit OTP" value={otp} onChange={e => setOtp(e.target.value)}
                className="input-field text-center text-lg tracking-widest" maxLength={6} required />
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Verifying...' : 'Verify OTP'}
              </button>
              <button type="button" onClick={() => setOtpSent(false)} className="w-full text-sm text-gray-500 hover:text-gray-700">
                Resend OTP
              </button>
            </form>
          )}

          <p className="text-center text-sm text-gray-500 mt-6">
            Don't have an account? <Link to="/register" className="text-brand-500 font-medium hover:text-brand-600">Sign up free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

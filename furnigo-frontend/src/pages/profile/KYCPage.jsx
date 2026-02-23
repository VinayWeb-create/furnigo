import { useState, useRef } from 'react';
import { useAuthStore } from '../../context/store';
import { userAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function KYCPage() {
  const { user, updateUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [files, setFiles] = useState({ aadhaarFront: null, aadhaarBack: null, panCard: null });
  const refs = { aadhaarFront: useRef(), aadhaarBack: useRef(), panCard: useRef() };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!files.aadhaarFront || !files.aadhaarBack) { toast.error('Upload Aadhaar front and back'); return; }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('aadhaarNumber', aadhaarNumber);
      if (files.aadhaarFront) formData.append('aadhaarFront', files.aadhaarFront);
      if (files.aadhaarBack) formData.append('aadhaarBack', files.aadhaarBack);
      if (files.panCard) formData.append('panCard', files.panCard);
      const res = await userAPI.submitKYC(formData);
      updateUser(res.data.data.user);
      toast.success('KYC submitted for review!');
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
    finally { setLoading(false); }
  };

  const kycStatus = user?.kyc?.status;
  const statusConfig = {
    verified: { color: 'bg-green-50 border-green-200 text-green-700', icon: '✅', title: 'KYC Verified!', desc: 'Your identity has been verified. You can now list items.' },
    submitted: { color: 'bg-blue-50 border-blue-200 text-blue-700', icon: '⏳', title: 'Under Review', desc: 'Your documents are being reviewed. This takes 24-48 hours.' },
    rejected: { color: 'bg-red-50 border-red-200 text-red-700', icon: '❌', title: 'KYC Rejected', desc: user?.kyc?.rejectionReason || 'Please resubmit with correct documents.' },
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-xl mx-auto px-4 py-8">
        <h1 className="font-display text-2xl font-bold mb-6">KYC Verification</h1>

        {kycStatus && statusConfig[kycStatus] && (
          <div className={`border-2 rounded-2xl p-4 mb-6 ${statusConfig[kycStatus].color}`}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{statusConfig[kycStatus].icon}</span>
              <div>
                <div className="font-bold">{statusConfig[kycStatus].title}</div>
                <div className="text-sm mt-0.5">{statusConfig[kycStatus].desc}</div>
              </div>
            </div>
          </div>
        )}

        {kycStatus !== 'verified' && kycStatus !== 'submitted' && (
          <form onSubmit={handleSubmit} className="card p-6 space-y-5">
            <div>
              <label className="block text-sm font-medium mb-1.5">Aadhaar Number *</label>
              <input type="text" value={aadhaarNumber} onChange={e => setAadhaarNumber(e.target.value)}
                placeholder="XXXX XXXX XXXX" maxLength={14} className="input-field" required />
            </div>
            {[
              { key: 'aadhaarFront', label: 'Aadhaar Front *', icon: '🪪' },
              { key: 'aadhaarBack', label: 'Aadhaar Back *', icon: '🪪' },
              { key: 'panCard', label: 'PAN Card (optional)', icon: '📄' },
            ].map(({ key, label, icon }) => (
              <div key={key}>
                <label className="block text-sm font-medium mb-1.5">{label}</label>
                <div onClick={() => refs[key].current.click()}
                  className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all ${files[key] ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 hover:border-brand-300'}`}>
                  {files[key] ? (
                    <div className="flex items-center justify-center gap-2 text-brand-600">
                      <span>✓</span><span className="text-sm font-medium">{files[key].name}</span>
                    </div>
                  ) : (
                    <div className="text-gray-500"><span className="text-xl block mb-1">{icon}</span><span className="text-sm">Click to upload</span></div>
                  )}
                </div>
                <input ref={refs[key]} type="file" accept="image/*,.pdf" onChange={e => setFiles(f => ({...f, [key]: e.target.files[0]}))} className="hidden" />
              </div>
            ))}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Submitting...' : 'Submit KYC Documents'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

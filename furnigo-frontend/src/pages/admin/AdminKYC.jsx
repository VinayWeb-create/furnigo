import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminKYC() {
  const [users, setUsers] = useState([]);
  useEffect(() => { adminAPI.getPendingKYC().then(res => setUsers(res.data.data.users || [])); }, []);

  const handleAction = async (userId, action) => {
    const reason = action === 'reject' ? prompt('Rejection reason:') : undefined;
    if (action === 'reject' && !reason) return;
    try {
      await adminAPI.updateKYC(userId, { action, reason });
      setUsers(prev => prev.filter(u => u._id !== userId));
      toast.success(`KYC ${action}d`);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-bold mb-6">KYC Review Queue ({users.length})</h1>
      <div className="space-y-4">
        {users.map(u => (
          <div key={u._id} className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border p-5">
            <div className="flex items-center gap-3 mb-4">
              <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}`} alt="" className="w-10 h-10 rounded-full" />
              <div>
                <div className="font-semibold">{u.name}</div>
                <div className="text-sm text-gray-500">{u.email || u.phone}</div>
              </div>
              <div className="ml-auto text-xs text-gray-500">Aadhaar: {u.kyc?.aadhaarNumber}</div>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {u.kyc?.aadhaarFront && <div><p className="text-xs text-gray-500 mb-1">Aadhaar Front</p><img src={u.kyc.aadhaarFront} alt="" className="w-full h-24 object-cover rounded-lg border" /></div>}
              {u.kyc?.aadhaarBack && <div><p className="text-xs text-gray-500 mb-1">Aadhaar Back</p><img src={u.kyc.aadhaarBack} alt="" className="w-full h-24 object-cover rounded-lg border" /></div>}
              {u.kyc?.panCard && <div><p className="text-xs text-gray-500 mb-1">PAN Card</p><img src={u.kyc.panCard} alt="" className="w-full h-24 object-cover rounded-lg border" /></div>}
            </div>
            <div className="flex gap-3">
              <button onClick={() => handleAction(u._id, 'approve')} className="bg-green-500 hover:bg-green-600 text-white font-semibold px-5 py-2 rounded-xl text-sm flex-1">✓ Approve KYC</button>
              <button onClick={() => handleAction(u._id, 'reject')} className="bg-red-100 text-red-700 hover:bg-red-200 font-semibold px-5 py-2 rounded-xl text-sm flex-1">✗ Reject</button>
            </div>
          </div>
        ))}
        {users.length === 0 && <div className="text-center py-10 text-gray-500">No pending KYC requests 🎉</div>}
      </div>
    </div>
  );
}

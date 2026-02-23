import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    adminAPI.getUsers({ page, search, limit: 20 }).then(res => {
      setUsers(res.data.data.users || []);
      setTotal(res.data.data.total || 0);
    }).finally(() => setLoading(false));
  }, [page, search]);

  const handleBan = async (userId, isBanned) => {
    const action = isBanned ? 'unban' : 'ban';
    const reason = isBanned ? '' : prompt('Ban reason:');
    if (!isBanned && !reason) return;
    try {
      await adminAPI.banUser(userId, { action, reason });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isBanned: !isBanned } : u));
      toast.success(`User ${action}ned`);
    } catch { toast.error('Failed'); }
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-xl font-bold">Users ({total})</h1>
        <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 dark:border-dark-border rounded-xl px-4 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-brand-400 bg-white dark:bg-dark-card" />
      </div>
      <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-100 dark:border-dark-border">
            <tr>{['Name', 'Email/Phone', 'Role', 'KYC', 'Joined', 'Actions'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-dark-border">
            {users.map(u => (
              <tr key={u._id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <img src={u.avatar || `https://ui-avatars.com/api/?name=${u.name}&size=32&background=f97316&color=fff`} alt="" className="w-7 h-7 rounded-full" />
                    <span className="font-medium">{u.name}</span>
                    {u.isBanned && <span className="badge bg-red-100 text-red-700 text-xs">Banned</span>}
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-500">{u.email || u.phone}</td>
                <td className="px-4 py-3"><span className="badge bg-gray-100 dark:bg-gray-800 text-gray-600 capitalize">{u.role}</span></td>
                <td className="px-4 py-3"><span className={`badge ${u.kyc?.status === 'verified' ? 'bg-green-100 text-green-700' : u.kyc?.status === 'submitted' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{u.kyc?.status || 'none'}</span></td>
                <td className="px-4 py-3 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button onClick={() => handleBan(u._id, u.isBanned)}
                    className={`text-xs px-3 py-1 rounded-lg font-medium ${u.isBanned ? 'bg-green-100 text-green-700 hover:bg-green-200' : 'bg-red-100 text-red-700 hover:bg-red-200'}`}>
                    {u.isBanned ? 'Unban' : 'Ban'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <div className="p-6 text-center text-gray-500">Loading...</div>}
      </div>
    </div>
  );
}

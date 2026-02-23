import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getDashboard().then(res => setData(res.data.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

  const stats = data?.stats || {};
  const monthlyData = (data?.charts?.monthlyBookings || []).reverse().map(d => ({
    name: `${d._id.month}/${d._id.year}`.slice(-7), bookings: d.count, revenue: d.revenue || 0,
  }));
  const COLORS = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ec4899'];
  const pieData = (data?.charts?.bookingsByStatus || []).map(d => ({ name: d._id, value: d.count }));

  const statCards = [
    { label: 'Total Users', val: stats.totalUsers, icon: '👥', color: 'bg-blue-50 text-blue-700' },
    { label: 'Active Listings', val: stats.activeListings, icon: '🏠', color: 'bg-green-50 text-green-700' },
    { label: 'Total Bookings', val: stats.totalBookings, icon: '📦', color: 'bg-purple-50 text-purple-700' },
    { label: 'Revenue', val: `₹${(stats.totalRevenue || 0).toLocaleString('en-IN')}`, icon: '💰', color: 'bg-brand-50 text-brand-700' },
    { label: 'Pending KYC', val: stats.pendingKYC, icon: '🪪', color: 'bg-yellow-50 text-yellow-700' },
    { label: 'Reports', val: stats.reportedListings, icon: '🚩', color: 'bg-red-50 text-red-700' },
  ];

  return (
    <div className="p-8">
      <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-6">Dashboard Overview</h1>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {statCards.map((s, i) => (
          <div key={i} className={`rounded-2xl p-5 ${s.color}`}>
            <div className="text-2xl mb-2">{s.icon}</div>
            <div className="text-2xl font-bold">{s.val}</div>
            <div className="text-sm font-medium mt-1">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-dark-card rounded-2xl p-5 border border-gray-100 dark:border-dark-border">
          <h2 className="font-semibold mb-4">Monthly Bookings & Revenue</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="bookings" fill="#f97316" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white dark:bg-dark-card rounded-2xl p-5 border border-gray-100 dark:border-dark-border">
          <h2 className="font-semibold mb-4">Bookings by Status</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name} ${value}`} labelLine={false} fontSize={10}>
                {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

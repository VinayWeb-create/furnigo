import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminRevenue() {
  const [revenue, setRevenue] = useState([]);
  useEffect(() => { adminAPI.getRevenue().then(res => setRevenue(res.data.data.revenueByMonth || [])); }, []);

  const chartData = revenue.filter(r => r._id.type === 'commission').reverse().map(r => ({
    name: `${r._id.month}/${r._id.year}`.slice(-7),
    revenue: r.total,
    count: r.count,
  }));

  const totalRevenue = revenue.filter(r => r._id.type === 'commission').reduce((sum, r) => sum + r.total, 0);

  return (
    <div className="p-6">
      <h1 className="font-display text-xl font-bold mb-6">Revenue Analytics</h1>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-brand-50 dark:bg-brand-900/20 rounded-2xl p-5">
          <div className="text-brand-600 text-sm font-medium mb-1">Total Commission</div>
          <div className="text-2xl font-bold text-brand-700">₹{totalRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div className="bg-green-50 dark:bg-green-900/20 rounded-2xl p-5">
          <div className="text-green-600 text-sm font-medium mb-1">Commission Rate</div>
          <div className="text-2xl font-bold text-green-700">10%</div>
        </div>
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-5">
          <div className="text-blue-600 text-sm font-medium mb-1">Total Transactions</div>
          <div className="text-2xl font-bold text-blue-700">{revenue.reduce((sum, r) => sum + r.count, 0)}</div>
        </div>
      </div>
      <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border p-5">
        <h2 className="font-semibold mb-4">Monthly Commission Revenue</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip formatter={val => `₹${val.toLocaleString('en-IN')}`} />
            <Line type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2} dot={{ fill: '#f97316', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import { format } from 'date-fns';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  useEffect(() => {
    adminAPI.getBookings({ status: statusFilter || undefined, limit: 30 }).then(res => setBookings(res.data.data.bookings || []));
  }, [statusFilter]);

  return (
    <div className="p-6">
      <div className="flex items-center gap-4 mb-6">
        <h1 className="font-display text-xl font-bold">Bookings</h1>
        <div className="flex gap-2 overflow-x-auto">
          {['', 'pending', 'confirmed', 'delivered', 'completed', 'cancelled', 'disputed'].map(s => (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium capitalize ${statusFilter === s ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>{s || 'All'}</button>
          ))}
        </div>
      </div>
      <div className="bg-white dark:bg-dark-card rounded-2xl border border-gray-100 dark:border-dark-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800 border-b"><tr>{['Item', 'Renter', 'Owner', 'Duration', 'Amount', 'Status'].map(h => <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-500">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-50 dark:divide-dark-border">
            {bookings.map(b => (
              <tr key={b._id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{b.listing?.title?.slice(0, 30)}...</td>
                <td className="px-4 py-3 text-gray-500">{b.renter?.name}</td>
                <td className="px-4 py-3 text-gray-500">{b.owner?.name}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{b.duration?.startDate && format(new Date(b.duration.startDate), 'dd MMM')} – {b.duration?.endDate && format(new Date(b.duration.endDate), 'dd MMM yy')}</td>
                <td className="px-4 py-3 font-semibold">₹{b.pricing?.totalAmount?.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3"><span className={`badge status-${b.status} text-xs`}>{b.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

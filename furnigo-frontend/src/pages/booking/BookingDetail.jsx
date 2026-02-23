import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingsAPI, paymentsAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

const statusOrder = ['pending', 'confirmed', 'approved', 'out_for_delivery', 'delivered', 'return_scheduled', 'completed'];

const statusLabels = {
  pending: { label: 'Booking Requested', icon: '📝' },
  confirmed: { label: 'Payment Confirmed', icon: '✅' },
  approved: { label: 'Owner Approved', icon: '👍' },
  out_for_delivery: { label: 'Out for Delivery', icon: '🚚' },
  delivered: { label: 'Delivered', icon: '📦' },
  return_scheduled: { label: 'Return Scheduled', icon: '📅' },
  completed: { label: 'Rental Complete', icon: '🎉' },
  cancelled: { label: 'Cancelled', icon: '❌' },
  disputed: { label: 'Disputed', icon: '⚠️' },
};

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = () => {
    bookingsAPI.getById(id).then(res => {
      setBooking(res.data.data.booking);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { refresh(); }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this booking?')) return;
    try {
      const res = await bookingsAPI.cancel(id, { reason: 'User requested cancellation' });
      setBooking(res.data.data.booking);
      toast.success('Booking cancelled');
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleStatusUpdate = async (status) => {
    try {
      const res = await bookingsAPI.updateStatus(id, { status });
      setBooking(res.data.data.booking);
      toast.success(`Status updated!`);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const payDeposit = async () => {
    try {
      const orderRes = await paymentsAPI.createDepositOrder({ bookingId: id });
      const { orderId, amount, currency, key } = orderRes.data.data;
      const options = {
        key, amount, currency,
        name: 'FurniGo', description: 'Security Deposit',
        order_id: orderId, theme: { color: '#f97316' },
        handler: async (response) => {
          await paymentsAPI.verifyPayment({ bookingId: id, razorpayOrderId: orderId, razorpayPaymentId: response.razorpay_payment_id, razorpaySignature: response.razorpay_signature, paymentType: 'deposit' });
          toast.success('Deposit paid!'); refresh();
        },
      };
      new window.Razorpay(options).open();
    } catch { toast.error('Failed'); }
  };

  if (loading) return <div className="pt-20 flex justify-center"><div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" /></div>;
  if (!booking) return <div className="pt-20 text-center text-gray-500">Booking not found</div>;

  const isRenter = booking.renter?._id === user?._id;
  const isOwner = booking.owner?._id === user?._id;
  const currentStatusIndex = statusOrder.indexOf(booking.status);
  const isCancelled = booking.status === 'cancelled';

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-display text-xl font-bold text-gray-900 dark:text-white">Booking Details</h1>
            <p className="text-xs text-gray-500 mt-0.5 font-mono">#{booking._id?.slice(-8).toUpperCase()}</p>
          </div>
          <span className={`badge text-sm px-3 py-1 ${isCancelled ? 'status-cancelled' : booking.status === 'completed' ? 'status-completed' : booking.status === 'delivered' ? 'status-delivered' : 'status-pending'}`}>
            {statusLabels[booking.status]?.icon} {statusLabels[booking.status]?.label || booking.status}
          </span>
        </div>

        {/* Listing */}
        <div className="card p-4 flex gap-4 mb-5 items-center">
          <img src={booking.listing?.images?.[0]?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'}
            alt="" className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
          <div className="flex-1">
            <Link to={`/listings/${booking.listing?._id}`} className="font-semibold text-gray-900 dark:text-white hover:text-brand-600">{booking.listing?.title}</Link>
            <p className="text-sm text-gray-500 mt-1">
              {new Date(booking.duration?.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })} →
              {new Date(booking.duration?.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              <span className="ml-2 text-brand-600 font-medium">({booking.duration?.totalDays} days)</span>
            </p>
            <p className="text-sm text-gray-500 mt-0.5">
              {isRenter ? `Owner: ${booking.owner?.name}` : `Renter: ${booking.renter?.name} · ${booking.renter?.phone || ''}`}
            </p>
          </div>
        </div>

        {/* Status timeline */}
        {!isCancelled && (
          <div className="card p-5 mb-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Booking Progress</h3>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700" />
              <div className="space-y-4">
                {statusOrder.map((s, i) => {
                  const isDone = currentStatusIndex >= i;
                  const isCurrent = currentStatusIndex === i;
                  const info = statusLabels[s];
                  return (
                    <div key={s} className="relative flex items-center gap-4 pl-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10 text-xs transition-all ${isDone ? 'bg-brand-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'} ${isCurrent ? 'ring-2 ring-brand-300 ring-offset-2 scale-125' : ''}`}>
                        {isDone ? '✓' : i + 1}
                      </div>
                      <p className={`text-sm font-medium ${isDone ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                        {info?.icon} {info?.label}
                      </p>
                      {isCurrent && <span className="badge bg-brand-100 text-brand-700 text-xs ml-auto">Now</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Payment */}
        <div className="card p-5 mb-5">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Payment Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Base Rent</span><span>₹{booking.pricing?.baseAmount?.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Security Deposit</span><span>₹{booking.pricing?.securityDeposit?.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between font-bold pt-2 border-t border-gray-100 dark:border-dark-border">
              <span>Total</span>
              <span className="text-brand-600">₹{booking.pricing?.totalAmount?.toLocaleString('en-IN')}</span>
            </div>
          </div>
          <div className="flex gap-2 mt-3">
            <span className={`badge ${booking.payment?.rentPayment?.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
              Rent: {booking.payment?.rentPayment?.status || 'pending'}
            </span>
            <span className={`badge ${booking.payment?.depositPayment?.status === 'paid' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
              Deposit: {booking.payment?.depositPayment?.status || 'pending'}
            </span>
          </div>
          {isRenter && booking.payment?.depositPayment?.status !== 'paid' && !isCancelled && (
            <button onClick={payDeposit} className="btn-secondary w-full mt-3 text-sm">
              💳 Pay Security Deposit (₹{booking.pricing?.securityDeposit?.toLocaleString('en-IN')})
            </button>
          )}
        </div>

        {/* Owner approve/reject */}
        {isOwner && booking.status === 'confirmed' && (
          <div className="card p-4 mb-5 bg-orange-50 dark:bg-orange-900/20 border-orange-100 dark:border-orange-900">
            <h3 className="font-semibold text-orange-800 dark:text-orange-300 mb-3">⏳ Action Required</h3>
            <p className="text-sm text-orange-700 dark:text-orange-400 mb-3">Renter has paid. Please approve or reject this booking.</p>
            <div className="flex gap-3">
              <button onClick={() => handleStatusUpdate('approved')} className="btn-primary flex-1 text-sm">✅ Approve</button>
              <button onClick={handleCancel} className="flex-1 border border-red-300 text-red-600 font-medium py-2.5 px-4 rounded-xl text-sm hover:bg-red-50 transition-colors">❌ Reject</button>
            </div>
          </div>
        )}

        {/* Delivery address */}
        {booking.delivery?.address && (
          <div className="card p-4 mb-5">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-1">Delivery Address</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">📍 {booking.delivery.address}</p>
          </div>
        )}

        <div className="flex gap-3">
          {isRenter && ['pending', 'confirmed'].includes(booking.status) && (
            <button onClick={handleCancel} className="flex-1 border border-red-200 text-red-600 font-medium py-3 px-4 rounded-xl hover:bg-red-50 transition-colors text-sm">
              Cancel Booking
            </button>
          )}
          <Link to={isRenter ? '/dashboard/renter' : '/dashboard/owner'} className="btn-secondary flex-1 text-center text-sm">
            ← Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}

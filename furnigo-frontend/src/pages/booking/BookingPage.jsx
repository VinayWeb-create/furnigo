import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingsAPI, bookingsAPI, paymentsAPI } from '../../services/api';
import { useAuthStore } from '../../context/store';
import toast from 'react-hot-toast';

const durationTypes = [
  { id: 'short', label: 'Short Term', desc: '1–7 days', icon: '📅' },
  { id: 'mid', label: 'Mid Term', desc: '1–6 months', icon: '🗓️' },
  { id: 'long', label: 'Long Term', desc: '6+ months', icon: '📆' },
];

export default function BookingPage() {
  const { listingId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [pricing, setPricing] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({
    startDate: today,
    endDate: '',
    durationType: 'mid',
    deliveryAddress: '',
  });

  useEffect(() => {
    listingsAPI.getById(listingId).then(res => {
      setListing(res.data.data.listing);
      setLoading(false);
    }).catch(() => { toast.error('Listing not found'); navigate('/listings'); });
  }, [listingId]);

  useEffect(() => {
    if (form.startDate && form.endDate && form.endDate > form.startDate) {
      bookingsAPI.calculatePrice({ listingId, startDate: form.startDate, endDate: form.endDate })
        .then(res => setPricing(res.data.data.pricing))
        .catch(() => {});
    }
  }, [form.startDate, form.endDate, listingId]);

  const setDurationPreset = (type) => {
    const start = new Date();
    const end = new Date();
    if (type === 'short') end.setDate(end.getDate() + 7);
    else if (type === 'mid') end.setMonth(end.getMonth() + 1);
    else end.setMonth(end.getMonth() + 6);
    setForm(f => ({
      ...f,
      durationType: type,
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0],
    }));
  };

  const handleBookNow = async () => {
    if (!form.endDate || form.endDate <= form.startDate) { toast.error('Select valid dates'); return; }
    if (!form.deliveryAddress) { toast.error('Enter delivery address'); return; }
    setBooking(true);
    try {
      const bookingRes = await bookingsAPI.create({
        listingId,
        startDate: form.startDate,
        endDate: form.endDate,
        deliveryAddress: form.deliveryAddress,
      });
      const bookingId = bookingRes.data.data.booking._id;

      const orderRes = await paymentsAPI.createRentOrder({ bookingId });
      const { orderId, amount, currency, key } = orderRes.data.data;

      const options = {
        key,
        amount,
        currency,
        name: 'FurniGo',
        description: `Rent: ${listing.title}`,
        order_id: orderId,
        prefill: { name: user.name, email: user.email || '', contact: user.phone || '' },
        theme: { color: '#f97316' },
        handler: async (response) => {
          try {
            await paymentsAPI.verifyPayment({
              bookingId,
              razorpayOrderId: orderId,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentType: 'rent',
            });
            toast.success('Booking confirmed! 🎉');
            navigate(`/bookings/${bookingId}`);
          } catch { toast.error('Payment verification failed'); }
        },
        modal: { ondismiss: () => { toast('Payment cancelled'); setBooking(false); } },
      };
      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
      setBooking(false);
    }
  };

  if (loading) return (
    <div className="pt-20 flex justify-center">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="pt-16 min-h-screen bg-gray-50 dark:bg-dark-bg">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="font-display text-2xl font-bold text-gray-900 dark:text-white mb-6">Book This Item</h1>
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="space-y-5">
            {/* Duration type selector */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Select Duration Type</h3>
              <div className="space-y-3">
                {durationTypes.map(dt => (
                  <label key={dt.id} className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all ${form.durationType === dt.id ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20' : 'border-gray-200 dark:border-dark-border'}`}>
                    <input type="radio" name="durationType" value={dt.id} checked={form.durationType === dt.id}
                      onChange={() => setDurationPreset(dt.id)} className="sr-only" />
                    <span className="text-2xl">{dt.icon}</span>
                    <div>
                      <div className="font-medium text-sm text-gray-900 dark:text-white">{dt.label}</div>
                      <div className="text-xs text-gray-500">{dt.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Date picker */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Select Dates</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">Start Date</label>
                  <input type="date" value={form.startDate} min={today}
                    onChange={e => setForm(f => ({...f, startDate: e.target.value}))} className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">End Date</label>
                  <input type="date" value={form.endDate} min={form.startDate || today}
                    onChange={e => setForm(f => ({...f, endDate: e.target.value}))} className="input-field text-sm" />
                </div>
              </div>
              {pricing && (
                <p className="text-sm text-green-600 mt-3 font-medium">
                  ✓ {pricing.totalDays} days selected
                  {pricing.totalDays > 180 && <span className="ml-2 badge bg-green-100 text-green-700">10% long-term discount!</span>}
                </p>
              )}
            </div>

            {/* Delivery address */}
            <div className="card p-5">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Delivery Address</h3>
              <textarea value={form.deliveryAddress} onChange={e => setForm(f => ({...f, deliveryAddress: e.target.value}))}
                placeholder="Enter your full delivery address..." className="input-field h-20 resize-none text-sm" />
            </div>
          </div>

          <div className="space-y-5">
            {/* Listing preview */}
            <div className="card p-4 flex gap-4 items-center">
              <img src={listing?.images?.find(i => i.isPrimary)?.url || listing?.images?.[0]?.url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'}
                alt={listing?.title} className="w-20 h-20 rounded-xl object-cover flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-sm text-gray-900 dark:text-white">{listing?.title}</h3>
                <p className="text-xs text-gray-500 mt-0.5">📍 {listing?.location?.city}, {listing?.location?.state}</p>
                <p className="text-xs text-gray-500 mt-1">Owner: {listing?.owner?.name}</p>
              </div>
            </div>

            {/* Price summary */}
            {pricing ? (
              <div className="card p-5">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Price Breakdown</h3>
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Rent ({pricing.totalDays} days)</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{pricing.baseAmount?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Security Deposit (refundable)</span>
                    <span className="font-medium text-gray-900 dark:text-white">₹{pricing.securityDeposit?.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="border-t border-gray-100 dark:border-dark-border pt-3 flex justify-between">
                    <span className="font-bold text-gray-900 dark:text-white">Total Payable</span>
                    <span className="font-bold text-brand-600 text-lg">₹{pricing.totalAmount?.toLocaleString('en-IN')}</span>
                  </div>
                  <p className="text-xs text-gray-500">Owner receives: ₹{pricing.ownerAmount?.toLocaleString('en-IN')} (after 10% commission)</p>
                </div>

                <button onClick={handleBookNow} disabled={booking || !form.endDate || !form.deliveryAddress}
                  className="btn-primary w-full mt-4 py-4 text-base disabled:opacity-50">
                  {booking
                    ? <span className="flex items-center justify-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Processing...</span>
                    : `Pay ₹${pricing.totalAmount?.toLocaleString('en-IN')} via Razorpay`}
                </button>

                <p className="text-center text-xs text-gray-500 mt-3 flex items-center justify-center gap-1">
                  <span className="text-green-500">🔒</span> 100% secure payment via Razorpay
                </p>
              </div>
            ) : (
              <div className="card p-5 text-center text-gray-500 text-sm">
                Select your rental dates to see pricing
              </div>
            )}

            <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-100 dark:border-blue-900">
              <h4 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">📋 Booking Policy</h4>
              <ul className="text-xs text-blue-700 dark:text-blue-400 space-y-1">
                <li>• Owner must approve your request</li>
                <li>• Security deposit refunded after return</li>
                <li>• Cancel 24hrs before for full refund</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

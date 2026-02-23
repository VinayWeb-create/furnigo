import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuthStore, useUIStore } from './context/store';

// Pages
import Home from './pages/Home';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import OTPVerify from './pages/auth/OTPVerify';
import CompleteProfile from './pages/auth/CompleteProfile';

import ListingsPage from './pages/listings/ListingsPage';
import ListingDetail from './pages/listings/ListingDetail';
import AddListing from './pages/listings/AddListing';
import EditListing from './pages/listings/EditListing';

import BookingPage from './pages/booking/BookingPage';
import BookingDetail from './pages/booking/BookingDetail';

import RenterDashboard from './pages/dashboard/RenterDashboard';
import OwnerDashboard from './pages/dashboard/OwnerDashboard';

import ProfilePage from './pages/profile/ProfilePage';
import KYCPage from './pages/profile/KYCPage';
import WishlistPage from './pages/profile/WishlistPage';

import ChatPage from './pages/chat/ChatPage';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminListings from './pages/admin/AdminListings';
import AdminBookings from './pages/admin/AdminBookings';
import AdminKYC from './pages/admin/AdminKYC';
import AdminRevenue from './pages/admin/AdminRevenue';

// Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingScreen from './components/ui/LoadingScreen';
import ProtectedRoute from './components/auth/ProtectedRoute';

function App() {
  const { loadUser, isLoading } = useAuthStore();
  const { darkMode } = useUIStore();

  useEffect(() => {
    if (darkMode) document.documentElement.classList.add('dark');
    loadUser();
  }, []);

  if (isLoading) return <LoadingScreen />;

  return (
    <Router>
      <div className="min-h-screen bg-white dark:bg-dark-bg font-body transition-colors duration-300">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: { borderRadius: '12px', fontFamily: 'DM Sans' },
          }}
        />
        <div id="recaptcha-container" />

        <Routes>
          {/* Public routes with Navbar */}
          <Route path="/" element={<><Navbar /><Home /><Footer /></>} />
          <Route path="/listings" element={<><Navbar /><ListingsPage /><Footer /></>} />
          <Route path="/listings/:id" element={<><Navbar /><ListingDetail /><Footer /></>} />

          {/* Auth routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-otp" element={<OTPVerify />} />
          <Route path="/complete-profile" element={<CompleteProfile />} />

          {/* Protected routes */}
          <Route path="/dashboard/renter" element={
            <ProtectedRoute>
              <Navbar />
              <RenterDashboard />
            </ProtectedRoute>
          } />
          <Route path="/dashboard/owner" element={
            <ProtectedRoute roles={['owner', 'both', 'admin']}>
              <Navbar />
              <OwnerDashboard />
            </ProtectedRoute>
          } />

          <Route path="/listings/add" element={
            <ProtectedRoute>
              <Navbar />
              <AddListing />
            </ProtectedRoute>
          } />
          <Route path="/listings/:id/edit" element={
            <ProtectedRoute>
              <Navbar />
              <EditListing />
            </ProtectedRoute>
          } />

          <Route path="/book/:listingId" element={
            <ProtectedRoute>
              <Navbar />
              <BookingPage />
            </ProtectedRoute>
          } />
          <Route path="/bookings/:id" element={
            <ProtectedRoute>
              <Navbar />
              <BookingDetail />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={<ProtectedRoute><Navbar /><ProfilePage /></ProtectedRoute>} />
          <Route path="/kyc" element={<ProtectedRoute><Navbar /><KYCPage /></ProtectedRoute>} />
          <Route path="/wishlist" element={<ProtectedRoute><Navbar /><WishlistPage /></ProtectedRoute>} />
          <Route path="/chat" element={<ProtectedRoute><Navbar /><ChatPage /></ProtectedRoute>} />
          <Route path="/chat/:roomId" element={<ProtectedRoute><Navbar /><ChatPage /></ProtectedRoute>} />

          {/* Admin routes */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="listings" element={<AdminListings />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="kyc" element={<AdminKYC />} />
            <Route path="revenue" element={<AdminRevenue />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

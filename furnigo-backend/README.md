# 🛋️ FurniGo – P2P Furniture & Appliance Rental Marketplace

> **Your Trusted Rental Partner** — A full-stack MERN + Vite application

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | Firebase OTP + Google OAuth + JWT |
| Payments | Razorpay |
| Images | Cloudinary |
| Realtime | Socket.io |
| State | Zustand |
| Charts | Recharts |

---

## 📁 Project Structure

```
furnigo/
├── furnigo-backend/
│   ├── server.js              # Entry point
│   ├── controllers/           # Business logic
│   │   ├── auth.controller.js
│   │   ├── listing.controller.js
│   │   ├── booking.controller.js
│   │   ├── payment.controller.js
│   │   └── admin.controller.js
│   ├── routes/                # API routes
│   ├── models/                # Mongoose schemas
│   │   ├── User.model.js
│   │   ├── Listing.model.js
│   │   ├── Booking.model.js
│   │   └── other.models.js
│   ├── middleware/
│   │   └── auth.middleware.js
│   ├── config/
│   │   ├── firebase.config.js
│   │   └── cloudinary.config.js
│   └── .env.example
│
└── furnigo-frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── auth/          (Login, Register, OTPVerify)
    │   │   ├── listings/      (ListingsPage, ListingDetail, AddListing, EditListing)
    │   │   ├── booking/       (BookingPage, BookingDetail)
    │   │   ├── dashboard/     (RenterDashboard, OwnerDashboard)
    │   │   ├── profile/       (ProfilePage, KYCPage, WishlistPage)
    │   │   ├── chat/          (ChatPage)
    │   │   └── admin/         (AdminLayout, Dashboard, Users, Listings, Bookings, KYC, Revenue)
    │   ├── components/
    │   │   ├── layout/        (Navbar, Footer)
    │   │   ├── ui/            (ListingCard, LoadingScreen)
    │   │   └── auth/          (ProtectedRoute)
    │   ├── context/
    │   │   └── store.js       (Zustand stores)
    │   ├── services/
    │   │   ├── api.js         (Axios API layer)
    │   │   └── firebase.js    (Firebase config)
    │   └── index.css
    └── .env.example
```

---

## ⚙️ Setup Guide

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- Firebase project
- Cloudinary account
- Razorpay account (test mode)

---

### 1. Clone & Install

```bash
# Backend
cd furnigo-backend
npm install

# Frontend
cd furnigo-frontend
npm install
```

---

### 2. Configure Backend Environment

```bash
cp .env.example .env
# Edit .env with your credentials
```

**Required environment variables:**

```env
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your_32_char_secret

# Firebase Admin SDK
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@project.iam.gserviceaccount.com

# Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_secret

# Razorpay (test keys)
RAZORPAY_KEY_ID=rzp_test_xxx
RAZORPAY_KEY_SECRET=your_secret

CLIENT_URL=http://localhost:5173
```

---

### 3. Configure Frontend Environment

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=AIza...
VITE_FIREBASE_AUTH_DOMAIN=project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456
VITE_FIREBASE_APP_ID=1:123:web:abc
VITE_RAZORPAY_KEY_ID=rzp_test_xxx
VITE_SOCKET_URL=http://localhost:5000
```

---

### 4. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Sign-in methods:
   - ✅ Phone (OTP)
   - ✅ Google
4. Add your domain to Authorized domains
5. Generate Admin SDK private key:
   - Project Settings → Service Accounts → Generate New Private Key
6. Add web app and copy config for frontend `.env`

---

### 5. Create Admin User

After starting the backend, run this in a separate terminal:

```bash
cd furnigo-backend
node -e "
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  const User = require('./models/User.model');
  const admin = await User.findOneAndUpdate(
    { email: 'admin@furnigo.com' },
    {
      name: 'FurniGo Admin',
      email: 'admin@furnigo.com',
      password: await bcrypt.hash('Admin@123', 12),
      role: 'admin',
      'kyc.status': 'verified'
    },
    { upsert: true, new: true }
  );
  console.log('Admin created:', admin.email);
  process.exit(0);
});
"
```

---

### 6. Run the Application

**Terminal 1 — Backend:**
```bash
cd furnigo-backend
npm run dev
# Server running at http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd furnigo-frontend
npm run dev
# App running at http://localhost:5173
```

---

## 🌐 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/firebase` | Firebase OTP login |
| POST | `/api/auth/google` | Google OAuth login |
| POST | `/api/auth/register` | Email/password register |
| POST | `/api/auth/login` | Email/password login |
| GET | `/api/auth/me` | Get current user |

### Listings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/listings` | Get all listings (with filters) |
| GET | `/api/listings/:id` | Get single listing |
| POST | `/api/listings` | Create listing (auth) |
| PATCH | `/api/listings/:id` | Update listing (owner) |
| DELETE | `/api/listings/:id` | Delete listing (owner) |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings` | Create booking |
| GET | `/api/bookings/my` | Get my bookings (renter) |
| GET | `/api/bookings/owner` | Get bookings (owner) |
| PATCH | `/api/bookings/:id/status` | Update status |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/create-rent-order` | Create Razorpay order |
| POST | `/api/payments/verify` | Verify payment |

### Admin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/dashboard` | Dashboard stats |
| PATCH | `/api/admin/users/:id/kyc` | Approve/reject KYC |
| PATCH | `/api/admin/listings/:id/status` | Approve/reject listing |

---

## 💰 Monetization

| Feature | Details |
|---------|---------|
| Commission | 10% of each booking (configurable via `COMMISSION_RATE`) |
| Featured Listings | Admin can feature listings for visibility |
| Security Deposit | Held by platform, refunded on return |
| Owner Subscription | Framework ready (basic/premium plans) |

---

## 🔒 Security Features

- JWT authentication with expiry
- Firebase OTP verification
- KYC document verification
- Role-based access control (renter/owner/admin)
- Auto-suspend listings with 5+ reports
- Razorpay signature verification
- Banned user detection

---

## 📱 Responsive Design

- Mobile-first Tailwind CSS design
- Dark/Light mode toggle
- Glassmorphism UI elements
- Smooth animations with CSS keyframes
- Sticky navigation with scroll detection

---

## 🚀 Production Deployment

### Backend (Railway/Render/Heroku)
```bash
npm run build
# Set all env variables in dashboard
# Set NODE_ENV=production
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# Set all VITE_ env variables
# Build command: npm run build
# Output directory: dist
```

---

## 📞 Support

For issues, create a GitHub issue or contact the development team.

**FurniGo** — *Your Trusted Rental Partner* 🛋️

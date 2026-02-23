import { create } from 'zustand';
import { authAPI } from '../services/api';

export const useAuthStore = create((set, get) => ({
  user: null,
  token: localStorage.getItem('furnigo_token') || null,
  isLoading: true,
  isAuthenticated: false,

  setToken: (token) => {
    localStorage.setItem('furnigo_token', token);
    set({ token });
  },

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  loadUser: async () => {
    const token = localStorage.getItem('furnigo_token');
    if (!token) return set({ isLoading: false });
    try {
      const res = await authAPI.getMe();
      set({ user: res.data.data.user, isAuthenticated: true, isLoading: false });
    } catch {
      localStorage.removeItem('furnigo_token');
      set({ user: null, isAuthenticated: false, isLoading: false, token: null });
    }
  },

  login: async (data) => {
    const res = await authAPI.login(data);
    const { token, data: { user } } = res.data;
    localStorage.setItem('furnigo_token', token);
    set({ token, user, isAuthenticated: true });
    return user;
  },

  loginWithFirebase: async (data) => {
    const res = await authAPI.firebaseLogin(data);
    const { token, data: { user } } = res.data;
    localStorage.setItem('furnigo_token', token);
    set({ token, user, isAuthenticated: true });
    return user;
  },

  loginWithGoogle: async (data) => {
    const res = await authAPI.googleLogin(data);
    const { token, data: { user } } = res.data;
    localStorage.setItem('furnigo_token', token);
    set({ token, user, isAuthenticated: true });
    return user;
  },

  register: async (data) => {
    const res = await authAPI.register(data);
    const { token, data: { user } } = res.data;
    localStorage.setItem('furnigo_token', token);
    set({ token, user, isAuthenticated: true });
    return user;
  },

  logout: () => {
    localStorage.removeItem('furnigo_token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  updateUser: (userData) => set((state) => ({ user: { ...state.user, ...userData } })),
}));

// ========== Listing Store ==========
export const useListingStore = create((set) => ({
  listings: [],
  featuredListings: [],
  currentListing: null,
  isLoading: false,
  total: 0,
  page: 1,
  filters: { category: '', condition: '', minPrice: '', maxPrice: '', sort: 'newest', distance: '10' },

  setListings: (listings, total) => set({ listings, total }),
  setFeaturedListings: (listings) => set({ featuredListings: listings }),
  setCurrentListing: (listing) => set({ currentListing: listing }),
  setLoading: (isLoading) => set({ isLoading }),
  setPage: (page) => set({ page }),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters }, page: 1 })),
  resetFilters: () => set({ filters: { category: '', condition: '', minPrice: '', maxPrice: '', sort: 'newest', distance: '10' }, page: 1 }),
}));

// ========== Booking Store ==========
export const useBookingStore = create((set) => ({
  myBookings: [],
  ownerBookings: [],
  currentBooking: null,
  isLoading: false,
  setMyBookings: (bookings) => set({ myBookings: bookings }),
  setOwnerBookings: (bookings) => set({ ownerBookings: bookings }),
  setCurrentBooking: (booking) => set({ currentBooking: booking }),
  setLoading: (isLoading) => set({ isLoading }),
}));

// ========== UI Store ==========
export const useUIStore = create((set) => ({
  darkMode: localStorage.getItem('darkMode') === 'true',
  sidebarOpen: false,
  toggleDarkMode: () => set((state) => {
    const next = !state.darkMode;
    localStorage.setItem('darkMode', next);
    if (next) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    return { darkMode: next };
  }),
  setSidebar: (open) => set({ sidebarOpen: open }),
}));

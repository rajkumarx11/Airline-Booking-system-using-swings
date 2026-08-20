import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { FlightBooking } from './components/FlightBooking';
import { DatasetInsights } from './components/DatasetInsights';
import { MyBookings } from './components/MyBookings';
import { AuthModal } from './components/AuthModal';
import { HelpChatWidget } from './components/HelpChatWidget';
import { Customer, Flight, Ticket, UserAccount } from './types';
import { INITIAL_INDIAN_FLIGHTS, INITIAL_CUSTOMERS } from './data/indianFlightData';
import {
  getDbStatus,
  fetchFlightsApi,
  fetchTicketsApi,
  fetchCustomersApi,
  fetchUsersApi,
  registerUserApi,
  saveTicketApi,
  saveCustomerApi,
  saveFlightApi,
  saveUserApi,
  deleteTicketApi,
  deleteCustomerApi,
  deleteFlightApi,
  deleteUserApi,
} from './services/api';
import { CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<'booking' | 'passengers' | 'tickets' | 'my-bookings' | 'analytics'>('booking');
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');

  // Theme Switcher State (persisted)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('airline_app_theme');
      if (saved === 'light' || saved === 'dark') return saved;
    } catch (e) {
      console.error('Theme load error', e);
    }
    return 'dark';
  });

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('airline_app_theme', next);
      return next;
    });
  };

  // Authenticated User State
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('airline_active_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Error loading saved user', e);
    }
    return {
      id: 'U001',
      firstName: 'Aarav',
      lastName: 'Sharma',
      username: 'aarav',
      email: 'aarav.sharma@gmail.com',
      role: 'Admin',
    };
  });

  // Registered Users Directory
  const [users, setUsers] = useState<UserAccount[]>([
    {
      id: 'U001',
      firstName: 'Aarav',
      lastName: 'Sharma',
      username: 'aarav',
      email: 'aarav.sharma@gmail.com',
      password: 'user123',
      role: 'Admin',
    },
    {
      id: 'U002',
      firstName: 'Priya',
      lastName: 'Patel',
      username: 'priya',
      email: 'priya.patel@yahoo.com',
      password: 'user123',
      role: 'Customer',
    },
  ]);

  // Auth Modal Controls
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'signin' | 'signup'>('signin');
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Global Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [dbConnected, setDbConnected] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  // Shared Application Data Records
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);
  const [flights, setFlights] = useState<Flight[]>(INITIAL_INDIAN_FLIGHTS);

  const [tickets, setTickets] = useState<Ticket[]>([
    {
      ticketId: 'TK001',
      userId: 'U001',
      flightId: '6E-204',
      airline: 'IndiGo',
      source: 'Delhi',
      destination: 'Mumbai',
      passengerName: 'Aarav Sharma',
      passport: 'P9283412',
      classType: 'Economy Class',
      seats: 1,
      totalPrice: 4500,
      bookingDate: '2026-07-22',
      flightDate: '2026-08-15',
      status: 'Confirmed',
      seatNumber: '12F',
      emailAlerts: true,
      smsAlerts: false,
      alertEmail: 'aarav.sharma@gmail.com',
    },
    {
      ticketId: 'TK002',
      userId: 'U002',
      flightId: 'UK-992P',
      airline: 'Vistara Premium Economy',
      source: 'Mumbai',
      destination: 'Delhi',
      passengerName: 'Priya Patel',
      passport: 'K8391024',
      classType: 'Premium Economy',
      seats: 1,
      totalPrice: 14200,
      bookingDate: '2026-07-22',
      flightDate: '2026-08-17',
      status: 'Confirmed',
      seatNumber: '04A',
      emailAlerts: true,
      smsAlerts: true,
      alertPhone: '+91 98765 43210',
      alertEmail: 'priya.patel@yahoo.com',
    },
  ]);

  // MongoDB Connection Check & Real-time Data Sync
  useEffect(() => {
    async function initDbSync() {
      const status = await getDbStatus();
      if (status.connected) {
        setDbConnected(true);

        // Fetch flights from MongoDB
        const flightsRes = await fetchFlightsApi();
        if (flightsRes?.data && Array.isArray(flightsRes.data)) {
          setFlights(flightsRes.data);
        }

        // Fetch tickets from MongoDB
        const ticketsRes = await fetchTicketsApi();
        if (ticketsRes?.data && Array.isArray(ticketsRes.data)) {
          setTickets(ticketsRes.data);
        }

        // Fetch customers from MongoDB
        const customersRes = await fetchCustomersApi();
        if (customersRes?.data && Array.isArray(customersRes.data)) {
          setCustomers(customersRes.data);
        }

        // Fetch users from MongoDB
        const usersRes = await fetchUsersApi();
        if (usersRes?.data && Array.isArray(usersRes.data)) {
          setUsers(usersRes.data);
        }
      } else {
        setDbConnected(false);
      }
    }

    initDbSync();
    // Poll MongoDB every 3 seconds for real-time live database updates across all sessions
    const interval = setInterval(initDbSync, 3000);
    return () => clearInterval(interval);
  }, []);

  // Custom setters that sync additions, updates, and deletions with MongoDB immediately
  const handleSetTickets: React.Dispatch<React.SetStateAction<Ticket[]>> = (action) => {
    setTickets((prev) => {
      const next = typeof action === 'function' ? action(prev) : action;
      next.forEach((t) => saveTicketApi(t));
      const nextIds = new Set(next.map((t) => t.ticketId));
      prev.filter((t) => !nextIds.has(t.ticketId)).forEach((t) => deleteTicketApi(t.ticketId));
      return next;
    });
  };

  const handleSetCustomers: React.Dispatch<React.SetStateAction<Customer[]>> = (action) => {
    setCustomers((prev) => {
      const next = typeof action === 'function' ? action(prev) : action;
      next.forEach((c) => saveCustomerApi(c));
      const nextIds = new Set(next.map((c) => c.id));
      prev.filter((c) => !nextIds.has(c.id)).forEach((c) => deleteCustomerApi(c.id));
      return next;
    });
  };

  const handleSetFlights: React.Dispatch<React.SetStateAction<Flight[]>> = (action) => {
    setFlights((prev) => {
      const next = typeof action === 'function' ? action(prev) : action;
      next.forEach((f) => saveFlightApi(f));
      const nextIds = new Set(next.map((f) => f.id));
      prev.filter((f) => !nextIds.has(f.id)).forEach((f) => deleteFlightApi(f.id));
      return next;
    });
  };

  const handleSetUsers: React.Dispatch<React.SetStateAction<UserAccount[]>> = (action) => {
    setUsers((prev) => {
      const next = typeof action === 'function' ? action(prev) : action;
      next.forEach((u) => saveUserApi(u));
      const nextIds = new Set(next.map((u) => u.id));
      prev.filter((u) => !nextIds.has(u.id)).forEach((u) => deleteUserApi(u.id));
      return next;
    });
  };

  // Persist logged in user state
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('airline_active_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('airline_active_user');
    }
  }, [currentUser]);

  const handleOpenAuth = (mode: 'signin' | 'signup', notice?: string) => {
    setAuthInitialMode(mode);
    setAuthNotice(notice || null);
    setIsAuthOpen(true);
  };

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUser(user);
    showToast(`Welcome back, ${user.firstName}! Signed in as ${user.role || 'User'}.`);
  };

  const handleRegisterUser = (newUser: UserAccount) => {
    setUsers((prev) => {
      if (prev.some((u) => u.username === newUser.username || u.email === newUser.email)) {
        return prev;
      }
      return [newUser, ...prev];
    });
    showToast(`Account registered successfully for ${newUser.firstName}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    showToast('You have signed out.');
  };

  return (
    <div className={`min-h-screen font-sans antialiased selection:bg-blue-600 selection:text-white flex flex-col transition-colors duration-200 ${
      theme === 'light' ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
    }`}>
      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-[200] bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-2xl flex items-center space-x-2 text-xs font-bold border border-emerald-400/30 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-white" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header Component */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        onOpenAuth={(mode) => handleOpenAuth(mode)}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        searchQuery={headerSearchQuery}
        onSearchChange={setHeaderSearchQuery}
        dbConnected={dbConnected}
      />

      {/* Main View Area */}
      <main className="w-full flex-1">
        {(activeTab === 'booking' || activeTab === 'passengers' || activeTab === 'tickets') && (
          <FlightBooking
            flights={flights}
            setFlights={handleSetFlights}
            customers={customers}
            setCustomers={handleSetCustomers}
            tickets={tickets}
            setTickets={handleSetTickets}
            currentUser={currentUser}
            onRequireAuth={(notice) => handleOpenAuth('signin', notice)}
            showToast={showToast}
            searchQuery={headerSearchQuery}
            activeTab={activeTab}
          />
        )}

        {activeTab === 'my-bookings' && (
          <MyBookings
            tickets={tickets}
            setTickets={handleSetTickets}
            currentUser={currentUser}
            onOpenAuth={(mode) => handleOpenAuth(mode)}
            onNavigateToSearch={() => setActiveTab('booking')}
            showToast={showToast}
            searchQuery={headerSearchQuery}
          />
        )}

        {activeTab === 'analytics' && <DatasetInsights flights={flights} />}
      </main>

      {/* Persistent Help Chat Widget */}
      <HelpChatWidget />

      {/* Auth Modal Component */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authInitialMode}
        onLoginSuccess={handleLoginSuccess}
        users={users}
        onRegisterUser={handleRegisterUser}
        messageNotice={authNotice}
      />
    </div>
  );
}

import React from 'react';
import { motion } from 'motion/react';
import { Plane, Search, Users, Ticket as TicketIcon, BarChart2, LogIn, UserPlus, LogOut, ShieldCheck, Luggage, Sun, Moon, Database } from 'lucide-react';
import { UserAccount } from '../types';

interface HeaderProps {
  activeTab: 'booking' | 'passengers' | 'tickets' | 'my-bookings' | 'analytics';
  setActiveTab: (tab: 'booking' | 'passengers' | 'tickets' | 'my-bookings' | 'analytics') => void;
  currentUser: UserAccount | null;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onLogout: () => void;
  theme?: 'dark' | 'light';
  onToggleTheme?: () => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  dbConnected?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  onOpenAuth,
  onLogout,
  theme = 'dark',
  onToggleTheme,
  searchQuery = '',
  onSearchChange,
  dbConnected = false,
}) => {
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab !== 'booking' && activeTab !== 'passengers' && activeTab !== 'tickets') {
      setActiveTab('booking');
    }
  };

  return (
    <header className={`${theme === 'light' ? 'bg-white/95 border-slate-200 text-slate-900' : 'bg-slate-900/95 border-slate-800 text-slate-100'} border-b sticky top-0 z-50 backdrop-blur-md transition-colors duration-200`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center justify-between py-2.5 lg:h-16 gap-3">
          
          {/* 1. Top Left Corner: Stylized Airplane Logo (NO Java Swing text) */}
          <div
            onClick={() => setActiveTab('booking')}
            className="flex items-center space-x-2.5 cursor-pointer group shrink-0"
            title="SkyBooking Airlines Reservation System"
          >
            <div className="relative p-2 bg-gradient-to-tr from-sky-500 via-indigo-600 to-blue-600 rounded-xl text-white shadow-md shadow-sky-500/25 group-hover:shadow-sky-500/40 transition-all overflow-hidden flex items-center justify-center">
              {/* Dynamic Jet Trajectory Trail */}
              <motion.div
                className="absolute bottom-1 -left-2 w-7 h-0.5 bg-gradient-to-r from-transparent via-sky-200 to-white rounded-full blur-[0.4px]"
                animate={{
                  x: [-4, 10, -4],
                  opacity: [0.3, 0.95, 0.3],
                  scaleX: [0.8, 1.3, 0.8],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 2.5,
                  ease: "easeInOut",
                }}
              />
              
              {/* Airplane Icon */}
              <motion.div
                animate={{
                  y: [0, -2, 0, 2, 0],
                  rotate: [-14, -10, -14, -18, -14],
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3,
                  ease: "easeInOut",
                }}
                whileHover={{
                  scale: 1.15,
                  rotate: -5,
                  transition: { duration: 0.3 }
                }}
              >
                <Plane className="w-5 h-5 text-white drop-shadow" />
              </motion.div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center space-x-1.5">
                <span className={`font-black text-base tracking-tight ${theme === 'light' ? 'text-slate-900' : 'text-white'}`}>
                  SkyBooking
                </span>
                <motion.div
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ repeat: Infinity, duration: 2 }}
                  className="w-2 h-2 rounded-full bg-emerald-400 shadow-sm shadow-emerald-400/50"
                />
              </div>
              <span className="text-[10px] font-semibold text-sky-400 tracking-wider uppercase font-mono">
                Indian Airlines
              </span>
            </div>
          </div>

          {/* 2. Center: Workable Header Search Bar */}
          <div className="w-full lg:w-80 flex-1 max-w-md mx-0 lg:mx-4">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <input
                id="header-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  if (onSearchChange) onSearchChange(e.target.value);
                }}
                placeholder="Search flights, routes, PNR, airlines, passengers..."
                className={`w-full pl-9 pr-8 py-1.5 text-xs rounded-xl border focus:outline-none transition-all ${
                  theme === 'light'
                    ? 'bg-slate-100 border-slate-300 text-slate-900 focus:border-blue-500 focus:bg-white'
                    : 'bg-slate-950 border-slate-800 text-slate-100 focus:border-blue-500 focus:bg-slate-900'
                }`}
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 pointer-events-none" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange && onSearchChange('')}
                  className="absolute right-2.5 text-slate-400 hover:text-white text-xs font-bold"
                  title="Clear Search"
                >
                  ✕
                </button>
              )}
            </form>
          </div>

          {/* 3. Section Navigation Tabs */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto max-w-full">
            <button
              id="header-tab-booking"
              onClick={() => setActiveTab('booking')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'booking'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>Search & Book</span>
            </button>

            <button
              id="header-tab-passengers"
              onClick={() => setActiveTab('passengers')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'passengers'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Passengers</span>
            </button>

            <button
              id="header-tab-tickets"
              onClick={() => setActiveTab('tickets')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'tickets'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <TicketIcon className="w-3.5 h-3.5" />
              <span>E-Tickets</span>
            </button>

            <button
              id="header-tab-my-bookings"
              onClick={() => setActiveTab('my-bookings')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'my-bookings'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <Luggage className="w-3.5 h-3.5 text-amber-400" />
              <span>My Bookings</span>
            </button>

            <button
              id="header-tab-analytics"
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                activeTab === 'analytics'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
              }`}
            >
              <BarChart2 className="w-3.5 h-3.5" />
              <span>Database</span>
            </button>
          </div>

          {/* 4. Right Top Corner Controls (Theme & Auth & DB Status) */}
          <div className="flex items-center space-x-2.5 shrink-0 justify-end">
            {/* MongoDB Connection Status Badge */}
            <div
              title={dbConnected ? "MongoDB Connected & Syncing" : "MongoDB Offline (Local Storage Mode)"}
              className={`px-2.5 py-1 rounded-xl border text-[11px] font-bold flex items-center space-x-1.5 transition-all ${
                dbConnected
                  ? 'bg-emerald-950/60 border-emerald-800/80 text-emerald-400'
                  : 'bg-amber-950/40 border-amber-800/50 text-amber-300'
              }`}
            >
              <div className={`w-2 h-2 rounded-full ${dbConnected ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400' : 'bg-amber-400'}`} />
              <Database className="w-3.5 h-3.5" />
              <span className="hidden md:inline font-mono">
                {dbConnected ? 'MongoDB' : 'Local Mode'}
              </span>
            </div>

            {/* Theme Toggle Button */}
            {onToggleTheme && (
              <button
                id="btn-toggle-theme"
                onClick={onToggleTheme}
                title={`Switch to ${theme === 'dark' ? 'High-Contrast Light' : 'Dark'} Mode`}
                className={`p-2 rounded-xl border text-xs font-semibold flex items-center transition-all ${
                  theme === 'light'
                    ? 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
                    : 'bg-slate-950 text-slate-200 border-slate-800 hover:bg-slate-800'
                }`}
              >
                {theme === 'dark' ? (
                  <Sun className="w-4 h-4 text-amber-400" />
                ) : (
                  <Moon className="w-4 h-4 text-slate-700" />
                )}
              </button>
            )}

            {/* Auth Controls */}
            {currentUser ? (
              <div className="flex items-center space-x-2 bg-slate-950 p-1 pl-2.5 rounded-xl border border-slate-800">
                <div className="flex items-center space-x-1.5">
                  <div className="w-6 h-6 rounded-lg bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-bold text-xs">
                    {currentUser.firstName?.[0] || 'U'}
                  </div>
                  <span className="text-xs font-bold text-slate-100 hidden sm:inline">
                    {currentUser.firstName}
                  </span>
                </div>

                <button
                  id="header-btn-logout"
                  onClick={onLogout}
                  title="Sign Out"
                  className="p-1.5 bg-slate-800 hover:bg-red-600/20 hover:text-red-300 text-slate-300 rounded-lg transition-colors border border-slate-700 hover:border-red-500/30"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  id="header-btn-signin"
                  onClick={() => onOpenAuth('signin')}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg transition-colors"
                >
                  Sign In
                </button>

                <button
                  id="header-btn-signup"
                  onClick={() => onOpenAuth('signup')}
                  className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold rounded-lg shadow-md shadow-blue-600/20 transition-all"
                >
                  Register
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};

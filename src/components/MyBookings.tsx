import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Ticket, UserAccount } from '../types';
import { updateTicketApi } from '../services/api';
import { downloadTicketAsText, printTicketHtml, downloadTicketAsImage } from '../utils/ticketDownload';
import {
  Ticket as TicketIcon,
  Plane,
  Calendar,
  Clock,
  QrCode,
  User,
  ShieldCheck,
  Search,
  CheckCircle2,
  XCircle,
  AlertCircle,
  LogIn,
  UserPlus,
  ArrowRight,
  Filter,
  Trash2,
  Sparkles,
  Download,
  Printer,
  Bell,
  Mail,
  Smartphone,
  Award,
  Crown,
  Gift,
  TrendingUp,
  Zap,
  Luggage,
  Image as ImageIcon
} from 'lucide-react';

interface MyBookingsProps {
  tickets: Ticket[];
  setTickets: React.Dispatch<React.SetStateAction<Ticket[]>>;
  currentUser: UserAccount | null;
  onOpenAuth: (mode: 'signin' | 'signup') => void;
  onNavigateToSearch: () => void;
  showToast: (msg: string) => void;
  searchQuery?: string;
}

export const MyBookings: React.FC<MyBookingsProps> = ({
  tickets,
  setTickets,
  currentUser,
  onOpenAuth,
  onNavigateToSearch,
  showToast,
  searchQuery = '',
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [searchTerm, setSearchTerm] = useState(searchQuery);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  React.useEffect(() => {
    if (searchQuery !== undefined) {
      setSearchTerm(searchQuery);
    }
  }, [searchQuery]);

  // If user is not logged in
  if (!currentUser) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="p-6 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl max-w-lg mx-auto space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-blue-600/10 text-blue-400 border border-blue-500/20 flex items-center justify-center mx-auto">
            <User className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-white">Access Your Personal Flight Bookings</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Please sign in or register an account to view your active reservations, upcoming itineraries, and download electronic boarding passes associated with your User ID.
            </p>
          </div>

          <div className="flex items-center justify-center space-x-3 pt-2">
            <button
              id="mybookings-btn-signin"
              onClick={() => onOpenAuth('signin')}
              className="flex items-center space-x-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-colors border border-slate-700"
            >
              <LogIn className="w-4 h-4 text-blue-400" />
              <span>Sign In</span>
            </button>

            <button
              id="mybookings-btn-signup"
              onClick={() => onOpenAuth('signup')}
              className="flex items-center space-x-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all border border-blue-400/20"
            >
              <UserPlus className="w-4 h-4" />
              <span>Register Account</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Filter user's specific tickets by User ID or matching passenger name/username
  const userTickets = tickets.filter((t) => {
    const isUserMatch =
      t.userId === currentUser.id ||
      (t.passengerName && t.passengerName.toLowerCase().includes(currentUser.firstName.toLowerCase())) ||
      (currentUser.username && t.passengerName.toLowerCase().includes(currentUser.username.toLowerCase()));
    return isUserMatch;
  });

  const todayStr = new Date().toISOString().split('T')[0];

  // Apply upcoming / past filter
  const filteredTickets = userTickets.filter((t) => {
    const matchesSearch =
      t.airline.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.source.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.ticketId.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    if (activeFilter === 'upcoming') {
      return t.flightDate >= todayStr;
    } else if (activeFilter === 'past') {
      return t.flightDate < todayStr;
    }
    return true;
  });

  const upcomingCount = userTickets.filter((t) => t.flightDate >= todayStr && t.status !== 'Cancelled').length;
  const totalSpent = userTickets
    .filter((t) => t.status !== 'Cancelled')
    .reduce((acc, t) => acc + t.totalPrice, 0);

  const handleCancelBooking = (ticketId: string) => {
    if (confirm(`Are you sure you want to cancel booking ${ticketId}?`)) {
      setTickets((prev) =>
        prev.map((t) => (t.ticketId === ticketId ? { ...t, status: 'Cancelled' } : t))
      );
      updateTicketApi(ticketId, { status: 'Cancelled' });
      showToast(`Booking ${ticketId} has been cancelled.`);
      if (selectedTicket?.ticketId === ticketId) {
        setSelectedTicket(null);
      }
    }
  };

  const handleToggleAlert = (ticketId: string, alertType: 'email' | 'sms') => {
    setTickets((prev) =>
      prev.map((t) => {
        if (t.ticketId === ticketId) {
          const isEmail = alertType === 'email';
          const updated = isEmail
            ? { ...t, emailAlerts: !t.emailAlerts }
            : { ...t, smsAlerts: !t.smsAlerts };
          const newState = isEmail ? updated.emailAlerts : updated.smsAlerts;
          updateTicketApi(ticketId, isEmail ? { emailAlerts: newState } : { smsAlerts: newState });
          showToast(`Turned ${newState ? 'ON' : 'OFF'} ${isEmail ? 'Email' : 'SMS'} flight alerts for ${ticketId}`);
          if (selectedTicket?.ticketId === ticketId) {
            setSelectedTicket(updated);
          }
          return updated;
        }
        return t;
      })
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* User Header Profile Card */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 p-6 rounded-2xl border border-blue-800/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center space-x-4">
          <div className="w-14 h-14 rounded-2xl bg-blue-600/20 text-blue-400 border border-blue-500/30 flex items-center justify-center font-black text-2xl shadow-inner">
            {currentUser.firstName?.[0] || 'U'}
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h2 className="text-xl font-extrabold text-white">
                {currentUser.firstName} {currentUser.lastName}
              </h2>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30 flex items-center space-x-1">
                <ShieldCheck className="w-3 h-3 text-blue-400" />
                <span>ID: {currentUser.id}</span>
              </span>
            </div>
            <p className="text-xs text-slate-300 font-mono">
              {currentUser.email} • Username: @{currentUser.username}
            </p>
          </div>
        </div>

        {/* Profile Statistics */}
        <div className="flex items-center space-x-3 w-full md:w-auto overflow-x-auto">
          <div className="bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 text-center min-w-[110px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">User Bookings</span>
            <span className="text-lg font-black text-white font-mono">{userTickets.length}</span>
          </div>

          <div className="bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 text-center min-w-[110px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Upcoming Trips</span>
            <span className="text-lg font-black text-blue-400 font-mono">{upcomingCount}</span>
          </div>

          <div className="bg-slate-950/80 px-4 py-2.5 rounded-xl border border-slate-800 text-center min-w-[130px]">
            <span className="text-[10px] font-mono text-slate-400 uppercase block">Total Spent</span>
            <span className="text-lg font-black text-emerald-400 font-mono">₹{totalSpent.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* LOYALTY DASHBOARD SECTION */}
      {(() => {
        const earnedPoints = userTickets
          .filter((t) => t.status !== 'Cancelled')
          .reduce((acc, t) => acc + (t.pointsEarned || Math.floor((t.totalPrice || 0) / 10)), 0);
        const welcomeBonus = 500;
        const totalLoyaltyPoints = earnedPoints + welcomeBonus;

        let tierName = 'Silver SkyMember';
        let tierBadge = '🥈 Silver Tier';
        let nextTierName = 'Gold SkyMember';
        let nextTierGoal = 1500;
        let progressPct = Math.min(100, Math.round((totalLoyaltyPoints / 1500) * 100));

        if (totalLoyaltyPoints >= 5000) {
          tierName = 'Diamond SkyElite';
          tierBadge = '💎 Diamond Tier';
          nextTierName = 'Max Tier Reached';
          nextTierGoal = 5000;
          progressPct = 100;
        } else if (totalLoyaltyPoints >= 2500) {
          tierName = 'Platinum SkyVIP';
          tierBadge = '🏆 Platinum Tier';
          nextTierName = 'Diamond SkyElite';
          nextTierGoal = 5000;
          progressPct = Math.min(100, Math.round(((totalLoyaltyPoints - 2500) / 2500) * 100));
        } else if (totalLoyaltyPoints >= 1500) {
          tierName = 'Gold SkyMember';
          tierBadge = '🥇 Gold Tier';
          nextTierName = 'Platinum SkyVIP';
          nextTierGoal = 2500;
          progressPct = Math.min(100, Math.round(((totalLoyaltyPoints - 1500) / 1000) * 100));
        }

        return (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
              <div className="flex items-center space-x-3">
                <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-yellow-400 rounded-2xl text-slate-950 shadow-lg shadow-amber-500/20">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <h3 className="text-base font-extrabold text-white">Loyalty SkyRewards Dashboard</h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center space-x-1">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span>{tierBadge}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    Earn 1 SkyPoint for every ₹10 spent on Indian domestic flight reservations.
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  if (totalLoyaltyPoints < 500) {
                    showToast('Minimum 500 SkyPoints required to redeem ₹500 flight voucher.');
                  } else {
                    showToast('₹500 Flight Discount Voucher unlocked! Use code SKY500 on your next booking.');
                  }
                }}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-amber-500/20 transition-all flex items-center space-x-1.5"
              >
                <Gift className="w-4 h-4" />
                <span>Redeem SkyPoints Voucher</span>
              </button>
            </div>

            {/* Dashboard Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              
              {/* Points & Balance */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono uppercase">SkyPoints Balance</span>
                  <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
                </div>
                <div className="text-3xl font-black text-amber-400 font-mono tracking-tight">
                  {totalLoyaltyPoints.toLocaleString()} <span className="text-sm font-sans font-bold text-slate-300">PTS</span>
                </div>
                <div className="text-[11px] text-slate-400 flex items-center space-x-1">
                  <Sparkles className="w-3 h-3 text-blue-400" />
                  <span>Includes 500 Welcome Bonus PTS</span>
                </div>
              </div>

              {/* Status Tier Progress */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">{tierName}</span>
                  <span className="text-[10px] font-mono text-blue-400 font-bold">Next: {nextTierName}</span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-900 rounded-full h-2 border border-slate-800 overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-400 h-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  ></div>
                </div>

                <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                  <span>Current Level</span>
                  <span>{totalLoyaltyPoints} / {nextTierGoal} PTS ({progressPct}%)</span>
                </div>
              </div>

              {/* Active Perks */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 space-y-1.5 text-xs">
                <span className="font-bold text-slate-200 block text-[11px] uppercase tracking-wider font-mono">Tier Privileges</span>
                <div className="space-y-1 text-[11px] text-slate-300">
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Priority Boarding & Gate Pass</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Free Seat Selection Privileges</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Complimentary +5kg Extra Luggage</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Filter and Search Bar */}
      <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Filter Buttons */}
        <div className="flex items-center space-x-2 w-full md:w-auto overflow-x-auto">
          <button
            id="mybookings-filter-all"
            onClick={() => setActiveFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeFilter === 'all'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            All Bookings ({userTickets.length})
          </button>

          <button
            id="mybookings-filter-upcoming"
            onClick={() => setActiveFilter('upcoming')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeFilter === 'upcoming'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Upcoming Flights ({upcomingCount})
          </button>

          <button
            id="mybookings-filter-past"
            onClick={() => setActiveFilter('past')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeFilter === 'past'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            Past / Completed
          </button>
        </div>

        {/* Search Bar & Book Button */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Filter by airline or city..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={onNavigateToSearch}
            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center space-x-1.5 whitespace-nowrap"
          >
            <Plane className="w-3.5 h-3.5" />
            <span>Book New Flight</span>
          </button>
        </div>
      </div>

      {/* Tickets List View with Motion Animations */}
      <AnimatePresence mode="wait">
        {filteredTickets.length > 0 ? (
          <motion.div
            key={activeFilter + searchTerm}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            {filteredTickets.map((t) => {
              const isUpcoming = t.flightDate >= todayStr && t.status !== 'Cancelled';
              const isCancelled = t.status === 'Cancelled';

              return (
                <motion.div
                  key={t.ticketId}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25 }}
                  className={`bg-slate-900 border rounded-2xl p-5 shadow-xl transition-all space-y-4 relative overflow-hidden ${
                    isCancelled
                      ? 'border-red-900/40 opacity-75'
                      : isUpcoming
                      ? 'border-blue-500/40 hover:border-blue-400'
                      : 'border-slate-800'
                  }`}
                >
                  {/* Header info */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`p-2.5 rounded-xl border ${
                          isCancelled
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-blue-600/10 text-blue-400 border-blue-500/20'
                        }`}
                      >
                        <TicketIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-white text-sm">{t.airline}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-950 rounded text-amber-400 font-bold border border-slate-800">
                            {t.ticketId}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 block mt-0.5">
                          Passenger: <strong className="text-slate-200">{t.passengerName}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      {isCancelled ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-red-500/10 text-red-400 text-[10px] font-mono font-bold rounded-full border border-red-500/20">
                          <XCircle className="w-3 h-3" />
                          <span>CANCELLED</span>
                        </span>
                      ) : isUpcoming ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono font-bold rounded-full border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>UPCOMING</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 bg-slate-800 text-slate-400 text-[10px] font-mono font-bold rounded-full border border-slate-700">
                          <span>COMPLETED</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Route detail */}
                  <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-slate-400">Departure</div>
                      <div className="text-sm font-bold text-white">{t.source}</div>
                    </div>

                    <div className="flex flex-col items-center">
                      <span className="text-[10px] font-mono text-blue-400">{t.classType}</span>
                      <div className="flex items-center space-x-1 my-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>
                        <div className="w-12 h-0.5 bg-blue-500/40"></div>
                        <Plane className="w-3.5 h-3.5 text-blue-400" />
                      </div>
                      <span className="text-[10px] text-amber-400 font-mono font-bold">Seat {t.seatNumber || '08A'}</span>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] text-slate-400">Destination</div>
                      <div className="text-sm font-bold text-white">{t.destination}</div>
                    </div>
                  </div>

                  {/* Flight Status Alert Toggles Card Bar */}
                  <div className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-xl border border-slate-800/60 text-[11px]">
                    <div className="flex items-center space-x-1.5 text-slate-400">
                      <Bell className="w-3.5 h-3.5 text-amber-400" />
                      <span>Delay Alerts:</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={() => handleToggleAlert(t.ticketId, 'email')}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all flex items-center space-x-1 border ${
                          t.emailAlerts
                            ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                            : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                        title="Toggle Email Status Notifications"
                      >
                        <Mail className="w-3 h-3" />
                        <span>Email {t.emailAlerts ? 'ON' : 'OFF'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleAlert(t.ticketId, 'sms')}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold transition-all flex items-center space-x-1 border ${
                          t.smsAlerts
                            ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-slate-900 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                        title="Toggle SMS Status Notifications"
                      >
                        <Smartphone className="w-3 h-3" />
                        <span>SMS {t.smsAlerts ? 'ON' : 'OFF'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Bottom details & action */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="space-y-0.5 text-xs">
                      <div className="flex items-center space-x-1 text-slate-400">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>Date: <strong className="text-slate-200">{t.flightDate}</strong></span>
                      </div>
                      <div className="text-[11px] text-emerald-400 font-mono font-bold">
                        Fare: ₹{t.totalPrice.toLocaleString()}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => downloadTicketAsText(t, currentUser.id)}
                        title="Download E-Ticket Text File"
                        className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl transition-colors border border-slate-700"
                      >
                        <Download className="w-4 h-4 text-blue-400" />
                      </button>

                      {!isCancelled && (
                        <button
                          onClick={() => handleCancelBooking(t.ticketId)}
                          title="Cancel Booking"
                          className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-colors border border-transparent hover:border-red-500/20"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}

                      <button
                        onClick={() => setSelectedTicket(t)}
                        className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center space-x-1"
                      >
                        <QrCode className="w-3.5 h-3.5" />
                        <span>Pass</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            key="empty-state"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="text-center py-16 bg-slate-900 rounded-3xl border border-dashed border-slate-800 space-y-4"
          >
            <TicketIcon className="w-12 h-12 text-slate-600 mx-auto" />
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white">No Flights Found for User ID {currentUser.id}</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                You do not have any {activeFilter !== 'all' ? activeFilter : ''} flight reservations associated with your current user account.
              </p>
            </div>
            <button
              onClick={onNavigateToSearch}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all inline-flex items-center space-x-2"
            >
              <Plane className="w-4 h-4" />
              <span>Search & Reserve Flights Now</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOARDING PASS MODAL */}
      {selectedTicket && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div id="boarding-pass-modal-card" className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden space-y-0">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 text-white flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Plane className="w-6 h-6 transform -rotate-12" />
                <div>
                  <h3 className="font-extrabold text-lg leading-none">BOARDING PASS</h3>
                  <span className="text-[11px] text-blue-200 font-mono">USER ID: {currentUser.id}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-white/80 hover:text-white p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 bg-slate-900 space-y-5">
              <div className="grid grid-cols-2 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Ticket Number</span>
                  <span className="font-bold font-mono text-amber-400 text-sm">{selectedTicket.ticketId}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Passenger</span>
                  <span className="font-bold text-slate-100 text-sm">{selectedTicket.passengerName}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Airline & Route</span>
                  <span className="font-semibold text-blue-400">{selectedTicket.airline} ({selectedTicket.source} → {selectedTicket.destination})</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Assigned Seat</span>
                  <span className="font-bold font-mono text-amber-400 text-sm">{selectedTicket.seatNumber || '08A'}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Cabin Class</span>
                  <span className="font-semibold text-emerald-400">{selectedTicket.classType}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Total Fare Paid</span>
                  <span className="font-extrabold text-emerald-400 font-mono text-sm">₹{selectedTicket.totalPrice.toLocaleString()}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Flight Date</span>
                  <span className="font-semibold text-slate-200">{selectedTicket.flightDate}</span>
                </div>

                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-mono block">Delay Alerts</span>
                  <span className="font-semibold text-blue-300">
                    {selectedTicket.emailAlerts && selectedTicket.smsAlerts
                      ? 'Email & SMS Active'
                      : selectedTicket.emailAlerts
                      ? 'Email Active'
                      : selectedTicket.smsAlerts
                      ? 'SMS Active'
                      : 'Disabled'}
                  </span>
                </div>
              </div>

              {/* Status Alert Toggles inside Boarding Pass Modal */}
              <div className="bg-slate-950 p-3.5 rounded-2xl border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center justify-between text-slate-300 border-b border-slate-800 pb-2">
                  <span className="font-bold flex items-center space-x-1.5">
                    <Bell className="w-3.5 h-3.5 text-blue-400" />
                    <span>Flight Change & Delay Notification Subscriptions</span>
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleAlert(selectedTicket.ticketId, 'email')}
                    className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                      selectedTicket.emailAlerts
                        ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    <Mail className="w-3.5 h-3.5 text-blue-400" />
                    <span>Email Alerts: {selectedTicket.emailAlerts ? 'ENABLED' : 'OFF'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleAlert(selectedTicket.ticketId, 'sms')}
                    className={`p-2 rounded-xl border text-xs font-bold transition-all flex items-center justify-center space-x-1.5 ${
                      selectedTicket.smsAlerts
                        ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/40'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>SMS Alerts: {selectedTicket.smsAlerts ? 'ENABLED' : 'OFF'}</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-4 rounded-2xl border border-slate-800">
                <div className="flex items-center space-x-3">
                  <QrCode className="w-10 h-10 text-blue-400" />
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 block">BOARDING VERIFICATION CODE</span>
                    <span className="text-xs font-mono font-bold text-slate-200 tracking-wider">
                      USER-{currentUser.id}-{selectedTicket.ticketId}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`text-[10px] font-mono px-2.5 py-1 rounded border ${
                      selectedTicket.status === 'Cancelled'
                        ? 'text-red-400 bg-red-500/10 border-red-500/20'
                        : 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                    }`}
                  >
                    STATUS: {selectedTicket.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Offline Reference Download & Print Options */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    id="btn-download-mybooking-ticket-png"
                    type="button"
                    onClick={() => {
                      const node = document.getElementById('boarding-pass-modal-card');
                      if (node) {
                        downloadTicketAsImage(node, selectedTicket.ticketId, selectedTicket.passengerName);
                      }
                    }}
                    className="px-3.5 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-1.5"
                  >
                    <ImageIcon className="w-4 h-4" />
                    <span>Download Card Image (.PNG)</span>
                  </button>

                  <button
                    id="btn-download-mybooking-ticket-txt"
                    onClick={() => downloadTicketAsText(selectedTicket, currentUser.id)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all border border-slate-700 flex items-center space-x-1.5"
                  >
                    <Download className="w-4 h-4 text-blue-400" />
                    <span>(.txt)</span>
                  </button>

                  <button
                    id="btn-print-mybooking-ticket-pdf"
                    onClick={() => printTicketHtml(selectedTicket, currentUser.id)}
                    className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all border border-slate-700 flex items-center space-x-1.5"
                  >
                    <Printer className="w-4 h-4 text-emerald-400" />
                    <span>Print / PDF</span>
                  </button>
                </div>

                <button
                  onClick={() => setSelectedTicket(null)}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl"
                >
                  Close Pass
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

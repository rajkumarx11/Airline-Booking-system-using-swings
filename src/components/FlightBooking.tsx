import React, { useState, useEffect } from 'react';
import { Customer, Flight, Ticket, UserAccount } from '../types';
import { SeatSelector } from './SeatSelector';
import { downloadTicketAsText, printTicketHtml } from '../utils/ticketDownload';
import { FlightRouteMap } from './FlightRouteMap';
import { PassportCameraScanner, ScannedPassportData } from './PassportCameraScanner';
import { saveCustomerApi, saveTicketApi, saveFlightApi } from '../services/api';
import {
  Plane,
  Search,
  Calendar,
  Clock,
  Ticket as TicketIcon,
  UserPlus,
  CheckCircle2,
  Users,
  Filter,
  CreditCard,
  QrCode,
  Info,
  Building2,
  Tag,
  Plus,
  Download,
  Printer,
  Bell,
  Mail,
  Smartphone,
  Sparkles,
  Luggage,
  ArrowRightLeft,
  X,
  Layers,
  Award,
  Heart,
  Camera,
  Compass,
  MapPin,
  Navigation,
  BellRing
} from 'lucide-react';

interface FlightBookingProps {
  flights: Flight[];
  setFlights: React.Dispatch<React.SetStateAction<Flight[]>>;
  customers: Customer[];
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  tickets: Ticket[];
  setTickets: React.Dispatch<React.SetStateAction<Ticket[]>>;
  currentUser: UserAccount | null;
  onRequireAuth: (actionDescription: string) => void;
  showToast: (msg: string) => void;
  searchQuery?: string;
  activeTab?: 'booking' | 'passengers' | 'tickets' | 'my-bookings' | 'analytics';
}

export const FlightBooking: React.FC<FlightBookingProps> = ({
  flights,
  setFlights,
  customers,
  setCustomers,
  tickets,
  setTickets,
  currentUser,
  onRequireAuth,
  showToast,
  searchQuery = '',
  activeTab,
}) => {
  // Navigation subtabs inside flight booking view
  const [activeSection, setActiveSection] = useState<'search' | 'seat-map' | 'passengers' | 'my-tickets' | 'add-flight'>('search');

  // Cabin Seat Map Explorer State
  const [seatMapFlight, setSeatMapFlight] = useState<Flight | null>(null);
  const [seatMapClassType, setSeatMapClassType] = useState<'Economy' | 'Premium Economy' | 'Business'>('Economy');
  const [seatMapCount, setSeatMapCount] = useState<number>(1);

  // Synchronize activeSection whenever activeTab changes from Header
  useEffect(() => {
    if (activeTab === 'passengers') setActiveSection('passengers');
    else if (activeTab === 'tickets') setActiveSection('my-tickets');
    else if (activeTab === 'booking') setActiveSection('search');
  }, [activeTab]);

  // Search parameters
  const [searchSource, setSearchSource] = useState('All');
  const [searchDest, setSearchDest] = useState('All');
  const [searchAirline, setSearchAirline] = useState('All');
  const [searchStops, setSearchStops] = useState('All');

  // Advanced Search Filters
  const [directOnly, setDirectOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(200000);
  const [depTimeRange, setDepTimeRange] = useState<'All' | 'Morning' | 'Afternoon' | 'Evening' | 'Night'>('All');

  // Standalone Cabin Seat Map Modal Preview
  const [previewFlightSeats, setPreviewFlightSeats] = useState<Flight | null>(null);

  // Recent Searches Caching State
  const storageKey = `recent_flight_searches_${currentUser ? currentUser.id : 'guest'}`;
  
  interface RecentSearchItem {
    id: string;
    source: string;
    destination: string;
    airline: string;
    stops: string;
    depTimeRange: string;
    timestamp: number;
  }

  const [recentSearches, setRecentSearches] = useState<RecentSearchItem[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // Sync recent searches when user account switches
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      setRecentSearches(saved ? JSON.parse(saved) : []);
    } catch (e) {
      setRecentSearches([]);
    }
  }, [currentUser?.id]);

  const recordSearch = (
    src: string,
    dest: string,
    air: string,
    stopsVal: string,
    timeRange: string
  ) => {
    if (src === 'All' && dest === 'All' && air === 'All' && stopsVal === 'All' && timeRange === 'All') {
      return;
    }

    const newItem: RecentSearchItem = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      source: src,
      destination: dest,
      airline: air,
      stops: stopsVal,
      depTimeRange: timeRange,
      timestamp: Date.now(),
    };

    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (item) =>
          !(
            item.source === src &&
            item.destination === dest &&
            item.airline === air &&
            item.stops === stopsVal &&
            item.depTimeRange === timeRange
          )
      );
      const updated = [newItem, ...filtered].slice(0, 5);
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const handleSourceChange = (val: string) => {
    setSearchSource(val);
    recordSearch(val, searchDest, searchAirline, searchStops, depTimeRange);
  };

  const handleDestChange = (val: string) => {
    setSearchDest(val);
    recordSearch(searchSource, val, searchAirline, searchStops, depTimeRange);
  };

  const handleAirlineChange = (val: string) => {
    setSearchAirline(val);
    recordSearch(searchSource, searchDest, val, searchStops, depTimeRange);
  };

  const handleStopsChange = (val: string) => {
    setSearchStops(val);
    recordSearch(searchSource, searchDest, searchAirline, val, depTimeRange);
  };

  const handleTimeRangeChange = (val: 'All' | 'Morning' | 'Afternoon' | 'Evening' | 'Night') => {
    setDepTimeRange(val);
    recordSearch(searchSource, searchDest, searchAirline, searchStops, val);
  };

  const applyRecentSearch = (item: RecentSearchItem) => {
    setSearchSource(item.source);
    setSearchDest(item.destination);
    setSearchAirline(item.airline);
    setSearchStops(item.stops);
    setDepTimeRange(item.depTimeRange as any);
    showToast(`Applied recent search filter: ${item.source} → ${item.destination}`);
  };

  const removeRecentSearch = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const updated = prev.filter((item) => item.id !== id);
      try {
        localStorage.setItem(storageKey, JSON.stringify(updated));
      } catch (err) {}
      return updated;
    });
  };

  const clearAllRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(storageKey);
    } catch (e) {}
    showToast('Cleared recent flight searches history.');
  };

  // Dynamic dropdown values computed from all loaded flights
  const dynamicSources = React.useMemo(() => {
    return Array.from(new Set(flights.map((f) => f.source))).sort();
  }, [flights]);

  const dynamicDestinations = React.useMemo(() => {
    return Array.from(new Set(flights.map((f) => f.destination))).sort();
  }, [flights]);

  const dynamicAirlines = React.useMemo(() => {
    return Array.from(new Set(flights.map((f) => f.airline))).sort();
  }, [flights]);

  // Helper to parse departure time string like "08:00 AM" or "09:30 PM" into 24-hr integer
  const parseDepHour = (timeStr: string): number => {
    if (!timeStr) return 0;
    const parts = timeStr.trim().split(' ');
    if (parts.length < 2) return 0;
    const timePart = parts[0];
    const ampm = parts[1].toUpperCase();
    const [hStr] = timePart.split(':');
    let hour = parseInt(hStr, 10) || 0;
    if (ampm === 'PM' && hour < 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
    return hour;
  };

  // Reset all filters to default
  const handleResetFilters = () => {
    setSearchSource('All');
    setSearchDest('All');
    setSearchAirline('All');
    setSearchStops('All');
    setDirectOnly(false);
    setMaxPrice(200000);
    setDepTimeRange('All');
  };

  // Selected Flight for Booking Modal
  const [bookingFlight, setBookingFlight] = useState<Flight | null>(null);

  // Booking Form State
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(customers[0] || null);

  // Auto-sync logged in user as selected passenger
  useEffect(() => {
    if (currentUser) {
      const match = customers.find(
        (c) =>
          (c.firstName.toLowerCase() === currentUser.firstName.toLowerCase() &&
            c.lastName.toLowerCase() === currentUser.lastName.toLowerCase()) ||
          (c.email && currentUser.email && c.email.toLowerCase() === currentUser.email.toLowerCase()) ||
          c.id === `CS_${currentUser.id}`
      );
      if (match) {
        setSelectedCustomer(match);
      } else {
        const userCustomer: Customer = {
          id: `CS_${currentUser.id}`,
          firstName: currentUser.firstName,
          lastName: currentUser.lastName,
          passport: `P${Math.floor(1000000 + Math.random() * 9000000)}`,
          email: currentUser.email || `${currentUser.username}@gmail.com`,
          phone: '+91 98765 43210',
          gender: 'Male',
          city: 'Delhi (NCR)',
        };
        setCustomers((prev) => {
          if (prev.some((c) => c.id === userCustomer.id)) return prev;
          return [userCustomer, ...prev];
        });
        saveCustomerApi(userCustomer);
        setSelectedCustomer(userCustomer);
      }
    } else if (customers.length > 0) {
      setSelectedCustomer(customers[0]);
    }
  }, [currentUser?.id, customers]);
  const [classType, setClassType] = useState<'Economy' | 'Premium Economy' | 'Business'>('Economy');
  const [seatCount, setSeatCount] = useState<number>(1);

  // Seat Selection, Baggage Weight & Notification Alerts State
  const [selectedSeats, setSelectedSeats] = useState<string[]>(['08A']);
  const [extraBaggageKg, setExtraBaggageKg] = useState<number>(0);
  const [emailAlerts, setEmailAlerts] = useState<boolean>(true);
  const [smsAlerts, setSmsAlerts] = useState<boolean>(false);
  const [alertPhone, setAlertPhone] = useState<string>('+91 98765 43210');
  const [alertEmail, setAlertEmail] = useState<string>('');

  // Flight Side-by-Side Comparison State
  const [comparedFlightIds, setComparedFlightIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Passport Scanner Modal State
  const [isPassportScannerOpen, setIsPassportScannerOpen] = useState(false);
  const [passportScannerTarget, setPassportScannerTarget] = useState<'directory' | 'inline'>('directory');

  // Java Swing 100% Application Modal State
  const [isJavaSwingModalOpen, setIsJavaSwingModalOpen] = useState(false);

  // Favorites & Price Drop Push Notifications State
  const [favoritedFlightIds, setFavoritedFlightIds] = useState<string[]>(['IN-001']);
  const [priceNotificationsEnabled, setPriceNotificationsEnabled] = useState<boolean>(true);

  // Selected Flight for Route Map Display
  const [selectedMapFlight, setSelectedMapFlight] = useState<Flight | null>(null);

  const toggleFavoriteFlight = (flightId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavoritedFlightIds((prev) => {
      const exists = prev.includes(flightId);
      if (exists) {
        showToast('Removed route from favorited price drop list.');
        return prev.filter((id) => id !== flightId);
      } else {
        showToast('Added route to favorited list! You will receive price drop notifications.');
        return [...prev, flightId];
      }
    });
  };

  const handleTogglePriceNotifications = async () => {
    if (!priceNotificationsEnabled) {
      if ('Notification' in window) {
        try {
          const permission = await Notification.requestPermission();
          if (permission === 'granted') {
            setPriceNotificationsEnabled(true);
            showToast('Real-time browser price drop push notifications enabled!');
          } else {
            setPriceNotificationsEnabled(true);
            showToast('Price drop notifications activated in app!');
          }
        } catch (err) {
          setPriceNotificationsEnabled(true);
          showToast('In-app price drop alerts active.');
        }
      } else {
        setPriceNotificationsEnabled(true);
        showToast('In-app price drop alerts active.');
      }
    } else {
      setPriceNotificationsEnabled(false);
      showToast('Disabled price drop notifications.');
    }
  };

  const simulatePriceDropAlert = () => {
    const targetFlight = flights.find((f) => favoritedFlightIds.includes(f.id)) || flights[0];
    if (!targetFlight) return;

    const discountRatio = 0.8;
    const oldPrice = targetFlight.price;
    const newPrice = Math.round(oldPrice * discountRatio);

    setFlights((prev) =>
      prev.map((f) => (f.id === targetFlight.id ? { ...f, price: newPrice } : f))
    );

    const alertTitle = `✈ Price Drop Alert: ${targetFlight.airline}!`;
    const alertBody = `Route ${targetFlight.source} → ${targetFlight.destination} dropped to ₹${newPrice.toLocaleString()}! Book now before seats fill up.`;

    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(alertTitle, { body: alertBody });
      } catch (e) {}
    }

    showToast(`PRICE DROP ALERT! ${targetFlight.airline} (${targetFlight.source} → ${targetFlight.destination}) dropped to ₹${newPrice.toLocaleString()}!`);
  };

  const handlePassportScanned = (data: ScannedPassportData) => {
    if (passportScannerTarget === 'directory') {
      setPassengerForm((prev) => ({
        ...prev,
        firstName: data.firstName,
        lastName: data.lastName,
        passport: data.passportNumber,
        city: data.city || prev.city,
        gender: (data.gender as any) || 'Male',
      }));
    } else {
      setNewCusFirstName(data.firstName);
      setNewCusLastName(data.lastName);
      setNewCusPassport(data.passportNumber);
      if (data.city) setNewCusCity(data.city);
    }
    setIsPassportScannerOpen(false);
    showToast(`Scanned passport for ${data.firstName} ${data.lastName} (${data.passportNumber})!`);
  };

  const getBaggageFee = (kg: number): number => {
    if (kg === 5) return 750;
    if (kg === 10) return 1400;
    if (kg === 15) return 2000;
    if (kg === 25) return 3200;
    return 0;
  };

  // On the fly Customer Creation State inside Booking Modal
  const [isAddingNewCustomer, setIsAddingNewCustomer] = useState(false);
  const [newCusFirstName, setNewCusFirstName] = useState('');
  const [newCusLastName, setNewCusLastName] = useState('');
  const [newCusPassport, setNewCusPassport] = useState('');
  const [newCusPhone, setNewCusPhone] = useState('');
  const [newCusCity, setNewCusCity] = useState('Delhi');

  // Dedicated Add Passenger Modal State
  const [isAddPassengerModalOpen, setIsAddPassengerModalOpen] = useState(false);
  const [passengerForm, setPassengerForm] = useState({
    firstName: '',
    lastName: '',
    passport: '',
    phone: '',
    email: '',
    city: 'Delhi',
    gender: 'Male' as 'Male' | 'Female' | 'Other',
  });

  const handleAddNewPassengerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengerForm.firstName.trim() || !passengerForm.lastName.trim() || !passengerForm.passport.trim()) {
      alert('Please fill in required passenger fields (First Name, Last Name, Passport / ID).');
      return;
    }

    const newCustomer: Customer = {
      id: `CS00${customers.length + 1}`,
      firstName: passengerForm.firstName.trim(),
      lastName: passengerForm.lastName.trim(),
      passport: passengerForm.passport.trim().toUpperCase(),
      email: passengerForm.email.trim() || `${passengerForm.firstName.trim().toLowerCase()}@gmail.com`,
      phone: passengerForm.phone.trim() || '+91 98765 00000',
      gender: passengerForm.gender,
      city: passengerForm.city.trim() || 'Delhi',
    };

    setCustomers([newCustomer, ...customers]);
    saveCustomerApi(newCustomer);
    setSelectedCustomer(newCustomer);
    setIsAddPassengerModalOpen(false);
    setPassengerForm({
      firstName: '',
      lastName: '',
      passport: '',
      phone: '',
      email: '',
      city: 'Delhi',
      gender: 'Male',
    });
    showToast(`Passenger ${newCustomer.firstName} ${newCustomer.lastName} added successfully!`);
  };

  // Ticket Pass Modal State (after booking success)
  const [issuedTicket, setIssuedTicket] = useState<Ticket | null>(null);

  // Auto-generate available flights for any searched route if none exist yet
  useEffect(() => {
    if (searchSource !== 'All' && searchDest !== 'All' && searchSource !== searchDest) {
      const cleanSrc = searchSource.split(' ')[0].toLowerCase();
      const cleanDst = searchDest.split(' ')[0].toLowerCase();
      
      const existingMatches = flights.filter(
        (f) =>
          f.source.toLowerCase().includes(cleanSrc) ||
          cleanSrc.includes(f.source.toLowerCase().split(' ')[0])
      ).filter(
        (f) =>
          f.destination.toLowerCase().includes(cleanDst) ||
          cleanDst.includes(f.destination.toLowerCase().split(' ')[0])
      );

      if (existingMatches.length === 0) {
        const todayStr = new Date().toISOString().split('T')[0];
        const newRouteFlights: Flight[] = [
          {
            id: `6E-${Math.floor(1000 + Math.random() * 9000)}`,
            airline: 'IndiGo',
            source: searchSource,
            destination: searchDest,
            date: todayStr,
            depTime: '06:15 AM',
            arrTime: '08:35 AM',
            duration: '2h 20m',
            stops: 'Non-stop',
            price: 4500,
          },
          {
            id: `AI-${Math.floor(100 + Math.random() * 900)}`,
            airline: 'Air India',
            source: searchSource,
            destination: searchDest,
            date: todayStr,
            depTime: '09:45 AM',
            arrTime: '12:10 PM',
            duration: '2h 25m',
            stops: 'Non-stop',
            price: 5800,
          },
          {
            id: `UK-${Math.floor(700 + Math.random() * 200)}`,
            airline: 'Vistara',
            source: searchSource,
            destination: searchDest,
            date: todayStr,
            depTime: '02:30 PM',
            arrTime: '04:55 PM',
            duration: '2h 25m',
            stops: 'Non-stop',
            price: 6400,
          },
          {
            id: `QP-${Math.floor(1000 + Math.random() * 9000)}`,
            airline: 'Akasa Air',
            source: searchSource,
            destination: searchDest,
            date: todayStr,
            depTime: '06:00 PM',
            arrTime: '08:15 PM',
            duration: '2h 15m',
            stops: 'Non-stop',
            price: 4100,
          },
          {
            id: `SG-${Math.floor(100 + Math.random() * 900)}`,
            airline: 'SpiceJet',
            source: searchSource,
            destination: searchDest,
            date: todayStr,
            depTime: '09:20 PM',
            arrTime: '11:35 PM',
            duration: '2h 15m',
            stops: 'Non-stop',
            price: 4900,
          },
        ];

        setFlights((prev) => [...newRouteFlights, ...prev]);
        newRouteFlights.forEach((f) => saveFlightApi(f));
      }
    }
  }, [searchSource, searchDest, flights.length]);

  // Filter flights based on search criteria
  const filteredFlights = flights.filter((f) => {
    const query = searchQuery.trim().toLowerCase();
    const matchSearchQuery =
      !query ||
      f.airline.toLowerCase().includes(query) ||
      f.id.toLowerCase().includes(query) ||
      f.source.toLowerCase().includes(query) ||
      f.destination.toLowerCase().includes(query) ||
      f.date.toLowerCase().includes(query) ||
      f.stops.toLowerCase().includes(query) ||
      f.depTime.toLowerCase().includes(query) ||
      f.arrTime.toLowerCase().includes(query) ||
      f.price.toString().includes(query);

    const cleanSearchSrc = searchSource === 'All' ? '' : searchSource.split(' ')[0].toLowerCase();
    const cleanSearchDst = searchDest === 'All' ? '' : searchDest.split(' ')[0].toLowerCase();

    const matchSource =
      searchSource === 'All' ||
      f.source.toLowerCase().includes(cleanSearchSrc) ||
      cleanSearchSrc.includes(f.source.toLowerCase().split(' ')[0]);

    const matchDest =
      searchDest === 'All' ||
      f.destination.toLowerCase().includes(cleanSearchDst) ||
      cleanSearchDst.includes(f.destination.toLowerCase().split(' ')[0]);

    const matchAirline = searchAirline === 'All' || f.airline.toLowerCase() === searchAirline.toLowerCase();
    const matchStops = searchStops === 'All' || f.stops === searchStops;
    const matchDirect = !directOnly || f.stops === 'Non-stop';
    const matchPrice = f.price <= maxPrice;

    let matchDepTime = true;
    if (depTimeRange !== 'All') {
      const hour = parseDepHour(f.depTime);
      if (depTimeRange === 'Morning') matchDepTime = hour >= 5 && hour < 12;
      else if (depTimeRange === 'Afternoon') matchDepTime = hour >= 12 && hour < 17;
      else if (depTimeRange === 'Evening') matchDepTime = hour >= 17 && hour < 21;
      else if (depTimeRange === 'Night') matchDepTime = hour >= 21 || hour < 5;
    }

    return matchSearchQuery && matchSource && matchDest && matchAirline && matchStops && matchDirect && matchPrice && matchDepTime;
  });

  // Filter passengers based on search query
  const filteredCustomers = customers.filter((c) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      c.firstName.toLowerCase().includes(query) ||
      c.lastName.toLowerCase().includes(query) ||
      c.id.toLowerCase().includes(query) ||
      c.passport.toLowerCase().includes(query) ||
      c.city.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query)
    );
  });

  // Filter issued tickets based on search query
  const filteredTickets = tickets.filter((t) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return (
      t.ticketId.toLowerCase().includes(query) ||
      t.flightId.toLowerCase().includes(query) ||
      t.airline.toLowerCase().includes(query) ||
      t.passengerName.toLowerCase().includes(query) ||
      t.source.toLowerCase().includes(query) ||
      t.destination.toLowerCase().includes(query) ||
      t.passport.toLowerCase().includes(query) ||
      t.classType.toLowerCase().includes(query)
    );
  });

  // Start Booking Flow
  const handleInitiateBooking = (flight: Flight, initialSeats?: string[]) => {
    if (!currentUser) {
      onRequireAuth(`Please Sign In or Register to book flight ${flight.airline} (${flight.id})`);
      return;
    }
    setBookingFlight(flight);

    // Auto-match logged-in user profile as passenger
    const match = customers.find(
      (c) =>
        (c.firstName.toLowerCase() === currentUser.firstName.toLowerCase() &&
          c.lastName.toLowerCase() === currentUser.lastName.toLowerCase()) ||
        (c.email && currentUser.email && c.email.toLowerCase() === currentUser.email.toLowerCase()) ||
        c.id === `CS_${currentUser.id}`
    );
    if (match) {
      setSelectedCustomer(match);
    } else {
      const userCustomer: Customer = {
        id: `CS_${currentUser.id}`,
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        passport: `P${Math.floor(1000000 + Math.random() * 9000000)}`,
        email: currentUser.email || `${currentUser.username}@gmail.com`,
        phone: '+91 98765 43210',
        gender: 'Male',
        city: 'Delhi (NCR)',
      };
      setCustomers((prev) => [userCustomer, ...prev]);
      saveCustomerApi(userCustomer);
      setSelectedCustomer(userCustomer);
    }

    if (initialSeats && initialSeats.length > 0) {
      setSelectedSeats(initialSeats);
    } else {
      setSelectedSeats(['08A']);
    }
    setExtraBaggageKg(0);
    setAlertEmail(currentUser.email || '');
  };

  // Confirm Ticket Reservation
  const handleConfirmReservation = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      onRequireAuth('Authentication required to issue tickets.');
      return;
    }

    if (!bookingFlight) return;

    let targetCustomer = selectedCustomer;

    // Handle new customer creation
    if (isAddingNewCustomer) {
      if (!newCusFirstName || !newCusLastName || !newCusPassport) {
        alert('Please fill in required customer details (First Name, Last Name, Passport).');
        return;
      }
      const newCus: Customer = {
        id: `CS00${customers.length + 1}`,
        firstName: newCusFirstName.trim(),
        lastName: newCusLastName.trim(),
        passport: newCusPassport.trim(),
        email: `${newCusFirstName.toLowerCase()}@gmail.com`,
        phone: newCusPhone.trim() || '+91 98765 00000',
        gender: 'Male',
        city: newCusCity,
      };
      setCustomers([newCus, ...customers]);
      saveCustomerApi(newCus);
      targetCustomer = newCus;
    }

    if (!targetCustomer) {
      alert('Please select or register a passenger.');
      return;
    }

    // Class multiplier
    const multiplier = classType === 'Business' ? 2.5 : classType === 'Premium Economy' ? 1.4 : 1.0;
    const unitPrice = Math.round(bookingFlight.price * multiplier);
    const baggageFee = getBaggageFee(extraBaggageKg);
    const totalPrice = (unitPrice * seatCount) + baggageFee;
    const pointsEarned = Math.floor(totalPrice / 10);

    const assignedSeatsStr = selectedSeats.length > 0 ? selectedSeats.join(', ') : '08A';

    const newTicket: Ticket = {
      ticketId: `TK00${tickets.length + 1}`,
      userId: currentUser.id,
      flightId: bookingFlight.id,
      airline: bookingFlight.airline,
      source: bookingFlight.source,
      destination: bookingFlight.destination,
      passengerName: `${targetCustomer.firstName} ${targetCustomer.lastName}`,
      passport: targetCustomer.passport,
      classType: `${classType} Class`,
      seats: seatCount,
      totalPrice: totalPrice,
      bookingDate: new Date().toISOString().split('T')[0],
      flightDate: bookingFlight.date,
      status: 'Confirmed',
      seatNumber: assignedSeatsStr,
      emailAlerts: emailAlerts,
      smsAlerts: smsAlerts,
      alertPhone: alertPhone,
      alertEmail: alertEmail || targetCustomer.email,
      baggageWeightKg: 15 + extraBaggageKg,
      baggageFee: baggageFee,
      pointsEarned: pointsEarned,
    };

    setTickets([newTicket, ...tickets]);
    saveTicketApi(newTicket);
    setIssuedTicket(newTicket);
    setBookingFlight(null);
    setIsAddingNewCustomer(false);
    showToast(`Ticket ${newTicket.ticketId} booked successfully! Seat: ${assignedSeatsStr}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Search Header Banner */}
      <div className="relative rounded-2xl bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 p-6 md:p-8 border border-blue-800/40 shadow-2xl overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 opacity-10 pointer-events-none flex items-center pr-12">
          <Plane className="w-80 h-80 text-white transform rotate-12" />
        </div>

        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-blue-500/20 rounded-full border border-blue-400/30 text-blue-300 text-xs font-semibold">
            <Building2 className="w-3.5 h-3.5 text-blue-400" />
            <span>Indian Domestic Airlines Reservation System</span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Find & Reserve Flights Across India
          </h1>

          <p className="text-sm text-slate-300 leading-relaxed">
            Search 12 domestic Indian airlines including IndiGo, Air India, SpiceJet, Vistara, Jet Airways, AirAsia, and GoAir with real-time fares and instant boarding passes.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-300">
            <div className="flex items-center space-x-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{flights.length} Indian Domestic Flights</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <Users className="w-4 h-4 text-blue-400" />
              <span>{customers.length} Passenger Profiles</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <TicketIcon className="w-4 h-4 text-amber-400" />
              <span>{tickets.length} Confirmed Reservations</span>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 p-2 rounded-2xl border border-slate-800 shadow-lg">
        <div className="flex items-center space-x-2">
          <button
            id="subtab-search-flights"
            onClick={() => setActiveSection('search')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSection === 'search'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>Search Flights</span>
          </button>

          <button
            id="subtab-seat-map"
            onClick={() => {
              if (!seatMapFlight && flights.length > 0) setSeatMapFlight(flights[0]);
              setActiveSection('seat-map');
            }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSection === 'seat-map'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Cabin Seat Map</span>
          </button>

          <button
            id="subtab-passengers"
            onClick={() => setActiveSection('passengers')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSection === 'passengers'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Passenger Directory ({customers.length})</span>
          </button>

          <button
            id="subtab-tickets"
            onClick={() => setActiveSection('my-tickets')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSection === 'my-tickets'
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <TicketIcon className="w-4 h-4" />
            <span>Issued Tickets ({tickets.length})</span>
          </button>

          <button
            id="subtab-java-swing"
            onClick={() => setIsJavaSwingModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl text-xs font-bold transition-all"
            title="View 100% Java Swing GUI Desktop Application Code"
          >
            <span>☕ 100% Java Swing App</span>
          </button>
        </div>

        {currentUser?.role === 'Admin' || currentUser?.role === 'Agent' ? (
          <button
            id="subtab-add-flight"
            onClick={() => setActiveSection('add-flight')}
            className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeSection === 'add-flight'
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 hover:bg-emerald-900/50'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>Add Flight Route</span>
          </button>
        ) : null}
      </div>

      {/* SECTION 1: SEARCH & BOOK FLIGHTS */}
      {activeSection === 'search' && (
        <div className="space-y-6">
          {/* Main Source-to-Destination Hero Flight Search Box */}
          <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-2xl space-y-5">
            {/* Top Bar: Trip Mode & Quick Stats */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
              <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => showToast('One Way flight search active.')}
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md shadow-blue-600/30"
                >
                  One Way
                </button>
                <button
                  type="button"
                  onClick={() => showToast('Round Trip fare search active.')}
                  className="px-4 py-1.5 text-slate-400 hover:text-slate-200 font-semibold text-xs rounded-xl transition-all hover:bg-slate-900"
                >
                  Round Trip
                </button>
              </div>

              <div className="flex items-center space-x-3">
                <span className="text-xs text-slate-400">
                  Showing <strong className="text-blue-400">{filteredFlights.length}</strong> of {flights.length} Indian routes
                </span>
                <button
                  id="btn-reset-filters"
                  onClick={handleResetFilters}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors border border-slate-700"
                >
                  Reset All
                </button>
              </div>
            </div>

            {/* Primary Source -> Swap -> Destination Widget */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
              {/* Origin Box */}
              <div className="lg:col-span-5 bg-slate-950 p-4 rounded-2xl border border-slate-800 hover:border-blue-500/50 transition-all space-y-1 relative group">
                <div className="flex items-center space-x-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>FROM (ORIGIN CITY)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    id="search-source-select"
                    value={searchSource}
                    onChange={(e) => handleSourceChange(e.target.value)}
                    className="w-full bg-transparent font-extrabold text-base sm:text-lg text-white focus:outline-none cursor-pointer py-1"
                  >
                    <option value="All" className="bg-slate-900 text-slate-200">
                      ✈ All Origin Cities ({dynamicSources.length})
                    </option>
                    {dynamicSources.map((city) => (
                      <option key={city} value={city} className="bg-slate-900 text-slate-200">
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {searchSource !== 'All' ? `Major Airport Terminal in ${searchSource}` : 'Select departure city across India'}
                </p>
              </div>

              {/* Swap Button */}
              <div className="lg:col-span-2 flex justify-center py-1 lg:py-0">
                <button
                  type="button"
                  id="btn-swap-source-dest"
                  onClick={() => {
                    const oldSrc = searchSource;
                    const oldDst = searchDest;
                    setSearchSource(oldDst);
                    setSearchDest(oldSrc);
                    recordSearch(oldDst, oldSrc, searchAirline, searchStops, depTimeRange);
                    showToast(`Swapped flight route: ${oldDst !== 'All' ? oldDst : 'Any Origin'} ✈ ${oldSrc !== 'All' ? oldSrc : 'Any Destination'}`);
                  }}
                  className="p-3 bg-blue-600 hover:bg-blue-500 text-white rounded-full shadow-lg shadow-blue-600/30 hover:scale-110 active:scale-95 transition-all border-2 border-slate-900"
                  title="Swap Origin & Destination Cities"
                >
                  <ArrowRightLeft className="w-5 h-5" />
                </button>
              </div>

              {/* Destination Box */}
              <div className="lg:col-span-5 bg-slate-950 p-4 rounded-2xl border border-slate-800 hover:border-amber-500/50 transition-all space-y-1 relative group">
                <div className="flex items-center space-x-2 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <Navigation className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>TO (DESTINATION CITY)</span>
                </div>
                <div className="flex items-center space-x-2">
                  <select
                    id="search-dest-select"
                    value={searchDest}
                    onChange={(e) => handleDestChange(e.target.value)}
                    className="w-full bg-transparent font-extrabold text-base sm:text-lg text-white focus:outline-none cursor-pointer py-1"
                  >
                    <option value="All" className="bg-slate-900 text-slate-200">
                      🛬 All Destination Cities ({dynamicDestinations.length})
                    </option>
                    {dynamicDestinations.map((city) => (
                      <option key={city} value={city} className="bg-slate-900 text-slate-200">
                        {city}
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-[11px] text-slate-400 truncate">
                  {searchDest !== 'All' ? `Arrival Airport Terminal in ${searchDest}` : 'Select destination airport in India'}
                </p>
              </div>
            </div>

            {/* Quick Popular Route Chips */}
            <div className="pt-2 flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold text-[11px] mr-1 flex items-center space-x-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Popular Routes:</span>
              </span>
              {[
                { src: 'Delhi (NCR)', dst: 'Mumbai (Maharashtra)', label: 'DEL ✈ BOM' },
                { src: 'Bengaluru (Karnataka)', dst: 'Delhi (NCR)', label: 'BLR ✈ DEL' },
                { src: 'Mumbai (Maharashtra)', dst: 'Goa (Mopa/Dabolim)', label: 'BOM ✈ GOI' },
                { src: 'Hyderabad (Telangana)', dst: 'Bengaluru (Karnataka)', label: 'HYD ✈ BLR' },
                { src: 'Kolkata (West Bengal)', dst: 'Chennai (Tamil Nadu)', label: 'CCU ✈ MAA' },
              ].map((route) => (
                <button
                  key={route.label}
                  type="button"
                  onClick={() => {
                    handleSourceChange(route.src);
                    handleDestChange(route.dst);
                    showToast(`Set flight search: ${route.label}`);
                  }}
                  className="px-3 py-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/50 text-slate-300 hover:text-white font-medium text-[11px] rounded-xl transition-all"
                >
                  {route.label}
                </button>
              ))}
            </div>

            {/* Secondary Filters Bar */}
            <div className="pt-3 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  AIRLINE CARRIER
                </label>
                <select
                  value={searchAirline}
                  onChange={(e) => handleAirlineChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="All">All Airlines ({dynamicAirlines.length})</option>
                  {dynamicAirlines.map((airline) => (
                    <option key={airline} value={airline}>
                      {airline}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  FLIGHT STOPS
                </label>
                <select
                  value={searchStops}
                  onChange={(e) => handleStopsChange(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="All">All Flight Stops</option>
                  <option value="Non-stop">Non-stop Only</option>
                  <option value="1 Stop">1 Stop</option>
                  <option value="2 Stops">2 Stops</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                  DEPARTURE TIME OF DAY
                </label>
                <select
                  id="filter-departure-time-select"
                  value={depTimeRange}
                  onChange={(e) => handleTimeRangeChange(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="All">All Departure Times</option>
                  <option value="Morning">🌅 Morning (05:00 AM - 12:00 PM)</option>
                  <option value="Afternoon">☀️ Afternoon (12:00 PM - 05:00 PM)</option>
                  <option value="Evening">🌆 Evening (05:00 PM - 09:00 PM)</option>
                  <option value="Night">🌙 Night (09:00 PM - 05:00 AM)</option>
                </select>
              </div>

              {/* Price Range Slider */}
              <div className="bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-300">Max Ticket Fare</span>
                  <span className="font-mono font-bold text-emerald-400">₹{maxPrice.toLocaleString()}</span>
                </div>
                <input
                  id="filter-price-slider"
                  type="range"
                  min={2000}
                  max={200000}
                  step={1000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-blue-500 h-1.5 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Real-time Price Drop Push Alerts Control Bar */}
          <div className="bg-slate-900 p-4 rounded-2xl border border-blue-500/30 shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
                <BellRing className="w-5 h-5 text-amber-400 animate-bounce" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="text-xs font-bold text-white">Real-Time Price Drop Browser Alerts</h4>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    {favoritedFlightIds.length} Routes Watched
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Receive instant browser push notifications when airlines drop ticket prices for favorited Indian domestic routes.
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-2.5 w-full md:w-auto justify-end">
              <button
                type="button"
                id="btn-simulate-price-drop"
                onClick={simulatePriceDropAlert}
                className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
                title="Test browser price drop push notification"
              >
                <Tag className="w-3.5 h-3.5" />
                <span>Simulate Price Drop</span>
              </button>

              <button
                type="button"
                id="btn-toggle-price-notifications"
                onClick={handleTogglePriceNotifications}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-xl border transition-all flex items-center space-x-1.5 ${
                  priceNotificationsEnabled
                    ? 'bg-emerald-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/20'
                    : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                }`}
              >
                <Bell className="w-3.5 h-3.5" />
                <span>{priceNotificationsEnabled ? 'Notifications Active' : 'Enable Push Alerts'}</span>
              </button>
            </div>
          </div>

          {/* Interactive Visual Flight Path Map Component */}
          <FlightRouteMap
            sourceCity={selectedMapFlight ? selectedMapFlight.source : searchSource !== 'All' ? searchSource : 'Delhi'}
            destCity={selectedMapFlight ? selectedMapFlight.destination : searchDest !== 'All' ? searchDest : 'Mumbai'}
            airline={selectedMapFlight?.airline}
            flightId={selectedMapFlight?.id}
            duration={selectedMapFlight?.duration}
            price={selectedMapFlight?.price}
          />

          {/* Recent Searches Section */}
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800/90 shadow-lg space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-200">Recent Searches ({recentSearches.length})</h4>
                  <p className="text-[10px] text-slate-400">Cached search history for {currentUser ? currentUser.name : 'Guest'}</p>
                </div>
              </div>
              {recentSearches.length > 0 && (
                <button
                  type="button"
                  id="btn-clear-recent-searches"
                  onClick={clearAllRecentSearches}
                  className="text-[11px] font-medium text-slate-400 hover:text-red-400 transition-colors"
                >
                  Clear History
                </button>
              )}
            </div>

            {recentSearches.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((item, idx) => (
                  <div
                    key={`${item.id || 'search'}_${idx}`}
                    onClick={() => applyRecentSearch(item)}
                    className="group flex items-center space-x-2 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-blue-500/50 px-3 py-1.5 rounded-xl cursor-pointer transition-all text-xs"
                  >
                    <Search className="w-3 h-3 text-blue-400 group-hover:scale-110 transition-transform" />
                    <div className="flex items-center space-x-1.5">
                      <span className="font-semibold text-slate-200">
                        {item.source !== 'All' ? item.source : 'Any Origin'}
                      </span>
                      <span className="text-slate-500">→</span>
                      <span className="font-semibold text-slate-200">
                        {item.destination !== 'All' ? item.destination : 'Any Destination'}
                      </span>
                      {item.airline !== 'All' && (
                        <span className="text-[10px] bg-blue-950 text-blue-300 px-1.5 py-0.5 rounded border border-blue-800/60 font-mono">
                          {item.airline}
                        </span>
                      )}
                      {item.depTimeRange !== 'All' && (
                        <span className="text-[10px] bg-amber-950 text-amber-300 px-1.5 py-0.5 rounded border border-amber-800/60 font-mono">
                          {item.depTimeRange}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => removeRecentSearch(item.id, e)}
                      className="text-slate-500 hover:text-slate-200 ml-1 rounded-full p-0.5 hover:bg-slate-700/50"
                      title="Remove search"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-[11px] text-slate-500 italic flex items-center space-x-1.5 py-1">
                <Info className="w-3.5 h-3.5 text-slate-600" />
                <span>No recent searches yet. Select filters above to automatically cache your flight searches.</span>
              </div>
            )}
          </div>

          {/* Flight Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredFlights.length > 0 ? (
              filteredFlights.map((flight, index) => (
                <div
                  key={`${flight.id}-${index}`}
                  className="bg-slate-900 border border-slate-800 hover:border-blue-500/50 rounded-2xl p-5 shadow-xl transition-all space-y-4 group"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="flex items-center space-x-3">
                      <div className="p-2.5 bg-blue-600/10 rounded-xl text-blue-400 border border-blue-500/20 group-hover:scale-105 transition-transform">
                        <Plane className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-slate-100 text-sm">{flight.airline}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-950 rounded text-slate-400 border border-slate-800">
                            {flight.id}
                          </span>
                        </div>
                        <span className="text-xs text-slate-400 flex items-center space-x-2 mt-0.5">
                          <span className="text-emerald-400 font-semibold">{flight.stops}</span>
                          <span>•</span>
                          <span>{flight.duration}</span>
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-extrabold text-emerald-400 font-mono">₹{flight.price.toLocaleString()}</div>
                      <div className="text-[10px] text-slate-400">per seat</div>
                    </div>
                  </div>

                  {/* Route Info */}
                  <div className="flex items-center justify-between bg-slate-950 p-3.5 rounded-xl border border-slate-800/80">
                    <div className="text-left">
                      <div className="text-xs text-slate-400">From</div>
                      <div className="text-sm font-bold text-slate-100">{flight.source}</div>
                      <div className="text-[11px] font-mono text-blue-400 mt-1 flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>{flight.depTime}</span>
                      </div>
                    </div>

                    <div className="flex flex-col items-center px-2">
                      <span className="text-[10px] font-mono text-slate-400 mb-1">{flight.stops}</span>
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        <div className="w-16 sm:w-24 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500"></div>
                        <Plane className="w-4 h-4 text-emerald-400 transform rotate-90" />
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs text-slate-400">To</div>
                      <div className="text-sm font-bold text-slate-100">{flight.destination}</div>
                      <div className="text-[11px] font-mono text-emerald-400 mt-1 flex items-center space-x-1 justify-end">
                        <Clock className="w-3 h-3" />
                        <span>{flight.arrTime}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center space-x-3">
                      <span className="text-xs text-slate-400 flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" />
                        <span>{flight.date}</span>
                      </span>

                      {/* Compare Checkbox */}
                      <label className="flex items-center space-x-1.5 cursor-pointer bg-slate-950 px-2.5 py-1 rounded-xl border border-slate-800 hover:border-blue-500/50 transition-colors text-xs">
                        <input
                          type="checkbox"
                          checked={comparedFlightIds.includes(flight.id)}
                          onChange={() => {
                            if (comparedFlightIds.includes(flight.id)) {
                              setComparedFlightIds(comparedFlightIds.filter((id) => id !== flight.id));
                            } else {
                              if (comparedFlightIds.length >= 3) {
                                showToast('You can pin up to 3 flights for comparison.');
                                return;
                              }
                              setComparedFlightIds([...comparedFlightIds, flight.id]);
                            }
                          }}
                          className="w-3.5 h-3.5 rounded text-blue-600 bg-slate-900 border-slate-700 focus:ring-blue-500"
                        />
                        <span className="text-[11px] text-slate-300 font-medium">Compare</span>
                      </label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        type="button"
                        onClick={(e) => toggleFavoriteFlight(flight.id, e)}
                        className={`p-2 rounded-xl border transition-all ${
                          favoritedFlightIds.includes(flight.id)
                            ? 'bg-rose-500/20 text-rose-400 border-rose-500/50 shadow-md shadow-rose-500/10'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200 border-slate-700'
                        }`}
                        title={favoritedFlightIds.includes(flight.id) ? 'Route favorited for price drop alerts' : 'Favorite route for price drop alerts'}
                      >
                        <Heart className={`w-4 h-4 ${favoritedFlightIds.includes(flight.id) ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedMapFlight(flight);
                          showToast(`Focused map trajectory on ${flight.source} → ${flight.destination}`);
                        }}
                        className={`px-2.5 py-2 text-xs font-semibold rounded-xl border transition-all flex items-center space-x-1 ${
                          selectedMapFlight?.id === flight.id
                            ? 'bg-blue-600 text-white border-blue-500 shadow-md shadow-blue-600/30 font-bold'
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                        }`}
                        title="Focus Flight Trajectory Curve Map"
                      >
                        <Compass className="w-3.5 h-3.5 text-blue-400" />
                        <span className="hidden sm:inline">Route Map</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPreviewFlightSeats(flight)}
                        className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white font-semibold text-xs rounded-xl border border-slate-700 transition-all flex items-center space-x-1"
                        title="Explore Cabin Map & Seat Layout"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                        <span>Seat Map</span>
                      </button>

                      <button
                        id={`book-btn-${flight.id}`}
                        onClick={() => handleInitiateBooking(flight)}
                        className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/20 transition-all flex items-center space-x-1.5"
                      >
                        <TicketIcon className="w-4 h-4" />
                        <span>Reserve</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 text-center py-12 bg-slate-900 rounded-2xl border border-dashed border-slate-800 space-y-3">
                <Plane className="w-12 h-12 text-slate-600 mx-auto" />
                <p className="text-sm text-slate-400">No flights match the selected Indian route filters.</p>
                <button
                  id="btn-reset-empty-filters"
                  onClick={handleResetFilters}
                  className="px-3.5 py-1.5 bg-slate-800 text-xs font-semibold text-slate-200 rounded-xl hover:bg-slate-700 transition-colors"
                >
                  Reset All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 1B: DEDICATED CABIN SEAT MAP EXPLORER */}
      {activeSection === 'seat-map' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <span>Interactive Cabin Seat Map & Real-Time Availability</span>
              </h3>
              <p className="text-xs text-slate-400">
                Explore aircraft seat maps, pricing surcharges, business class recliners, and extra legroom exit rows across Indian domestic routes.
              </p>
            </div>

            <button
              id="btn-proceed-from-seatmap-section"
              onClick={() => {
                const targetF = seatMapFlight || flights[0];
                if (targetF) {
                  handleInitiateBooking(targetF, selectedSeats);
                }
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center space-x-1.5"
            >
              <TicketIcon className="w-4 h-4" />
              <span>Proceed to Booking with Seats ({selectedSeats.join(', ') || 'Auto'})</span>
            </button>
          </div>

          {/* Flight Selector Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Select Flight Route:</label>
              <select
                id="seatmap-flight-select"
                value={seatMapFlight?.id || flights[0]?.id || ''}
                onChange={(e) => {
                  const f = flights.find((fl) => fl.id === e.target.value);
                  if (f) setSeatMapFlight(f);
                }}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
              >
                {flights.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.airline} ({f.id}) — {f.source} → {f.destination} (₹{f.price.toLocaleString()})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Cabin Class Tier:</label>
              <select
                id="seatmap-classtype-select"
                value={seatMapClassType}
                onChange={(e) => setSeatMapClassType(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
              >
                <option value="Economy">Economy Class (Standard)</option>
                <option value="Premium Economy">Premium Economy (Exit Row Surcharge)</option>
                <option value="Business">Business Class (Row 01-03 Premium)</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">Seats / Passengers Needed:</label>
              <input
                id="seatmap-seatcount-input"
                type="number"
                min={1}
                max={6}
                value={seatMapCount}
                onChange={(e) => setSeatMapCount(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white"
              />
            </div>
          </div>

          {/* Seat Selector Component */}
          <SeatSelector
            classType={seatMapClassType}
            seatCount={seatMapCount}
            selectedSeats={selectedSeats}
            onSelectSeats={setSelectedSeats}
            flightId={seatMapFlight?.id || seatMapFlight?.flightId}
            tickets={tickets}
            currentUser={currentUser}
            onRequireAuth={onRequireAuth}
          />

          <div className="flex justify-end pt-2">
            <button
              id="btn-bottom-proceed-from-seatmap"
              onClick={() => {
                const targetF = seatMapFlight || flights[0];
                if (targetF) {
                  handleInitiateBooking(targetF, selectedSeats);
                }
              }}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 flex items-center space-x-2"
            >
              <TicketIcon className="w-4 h-4" />
              <span>Proceed to Reserve {seatMapFlight?.airline || 'Flight'} with Seats ({selectedSeats.join(', ') || 'Auto'})</span>
            </button>
          </div>
        </div>
      )}

      {/* SECTION 2: PASSENGER DIRECTORY */}
      {activeSection === 'passengers' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-800 pb-4 gap-3">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Users className="w-5 h-5 text-blue-400" />
                <span>Passenger Directory</span>
              </h3>
              <p className="text-xs text-slate-400">
                Registered customer profiles available for domestic flight bookings.
              </p>
            </div>

            <button
              id="btn-add-passenger-directory"
              onClick={() => {
                if (!currentUser) {
                  onRequireAuth('Sign in or register to add new passengers.');
                  return;
                }
                setIsAddPassengerModalOpen(true);
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center space-x-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ Add Passenger</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {filteredCustomers.length > 0 ? (
              filteredCustomers.map((c) => (
                <div
                  key={c.id}
                  className="bg-slate-950 p-4 rounded-xl border border-slate-800 hover:border-slate-700 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {c.id}
                    </span>
                    <span className="text-[11px] text-slate-400">{c.city}</span>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-white">
                      {c.firstName} {c.lastName}
                    </h4>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">Passport: {c.passport}</p>
                  </div>

                  <div className="text-xs text-slate-400 space-y-1 pt-2 border-t border-slate-800/80">
                    <div className="flex justify-between">
                      <span>Phone:</span>
                      <span className="font-mono text-slate-200">{c.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Email:</span>
                      <span className="text-slate-300 truncate max-w-[150px]">{c.email}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-3 text-center py-8 text-xs text-slate-400">
                No passengers match your search criteria.
              </div>
            )}
          </div>
        </div>
      )}

      {/* SECTION 3: ISSUED TICKETS */}
      {activeSection === 'my-tickets' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <TicketIcon className="w-5 h-5 text-amber-400" />
                <span>Issued E-Tickets</span>
              </h3>
              <p className="text-xs text-slate-400">
                Active electronic ticket reservations for domestic flights.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[11px] border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Ticket ID</th>
                  <th className="py-3 px-4">Airline / Flight</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Passenger</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Total Fare</th>
                  <th className="py-3 px-4">Flight Date</th>
                  <th className="py-3 px-4 text-right">Pass</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono">
                {filteredTickets.length > 0 ? (
                  filteredTickets.map((t) => (
                    <tr key={t.ticketId} className="hover:bg-slate-800/50">
                      <td className="py-3 px-4 font-bold text-amber-400">{t.ticketId}</td>
                      <td className="py-3 px-4 font-semibold text-slate-100">{t.airline} ({t.flightId})</td>
                      <td className="py-3 px-4 text-slate-300">{t.source} → {t.destination}</td>
                      <td className="py-3 px-4 text-slate-200 font-sans font-medium">{t.passengerName}</td>
                      <td className="py-3 px-4 text-blue-400">{t.classType}</td>
                      <td className="py-3 px-4 font-extrabold text-emerald-400">₹{t.totalPrice.toLocaleString()}</td>
                      <td className="py-3 px-4 text-slate-400">{t.flightDate}</td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => setIssuedTicket(t)}
                          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-blue-300 text-[11px] font-sans font-semibold rounded-lg"
                        >
                          Boarding Pass
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-xs text-slate-400">
                      No issued tickets match your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 4: ADD FLIGHT ROUTE */}
      {activeSection === 'add-flight' && (
        <div className="max-w-2xl mx-auto bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4">
          <h3 className="text-base font-bold text-white border-b border-slate-800 pb-3 flex items-center space-x-2">
            <Plane className="w-5 h-5 text-emerald-400" />
            <span>Add Indian Flight Schedule</span>
          </h3>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              const airline = (form.elements.namedItem('airline') as HTMLSelectElement).value;
              const source = (form.elements.namedItem('source') as HTMLSelectElement).value;
              const dest = (form.elements.namedItem('dest') as HTMLSelectElement).value;
              const stops = (form.elements.namedItem('stops') as HTMLSelectElement).value as any;
              const price = Number((form.elements.namedItem('price') as HTMLInputElement).value);

              if (price) {
                const newF: Flight = {
                  id: `IN-00${flights.length + 1}`,
                  airline,
                  source,
                  destination: dest,
                  date: '2026-08-20',
                  depTime: '08:30 AM',
                  arrTime: '11:00 AM',
                  duration: stops === 'Non-stop' ? '2h 30m' : '4h 15m',
                  stops,
                  price,
                };
                setFlights([newF, ...flights]);
                showToast(`Route ${newF.airline} (${newF.source} → ${newF.destination}) created!`);
                setActiveSection('search');
              }
            }}
            className="space-y-4 text-xs"
          >
            <div>
              <label className="block text-slate-300 font-semibold mb-1">Airline *</label>
              <select name="airline" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white">
                <option>IndiGo</option>
                <option>Air India</option>
                <option>SpiceJet</option>
                <option>Vistara</option>
                <option>GoAir</option>
                <option>AirAsia India</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Origin City</label>
                <select name="source" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white">
                  <option>Delhi</option>
                  <option>Mumbai</option>
                  <option>Bangalore</option>
                  <option>Kolkata</option>
                  <option>Hyderabad</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Destination City</label>
                <select name="dest" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white">
                  <option>Mumbai</option>
                  <option>Bangalore</option>
                  <option>Kolkata</option>
                  <option>Cochin</option>
                  <option>Chennai</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Flight Stops</label>
                <select name="stops" className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white">
                  <option>Non-stop</option>
                  <option>1 Stop</option>
                  <option>2 Stops</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Ticket Fare (₹ INR) *</label>
                <input
                  name="price"
                  type="number"
                  required
                  defaultValue={5500}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20"
            >
              Add Flight Route
            </button>
          </form>
        </div>
      )}

      {/* BOOKING MODAL */}
      {bookingFlight && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950 border-b border-slate-800 shrink-0">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/20">
                  <TicketIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white leading-tight">
                    Book {bookingFlight.airline} ({bookingFlight.id})
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Route: {bookingFlight.source} → {bookingFlight.destination} ({bookingFlight.stops})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingFlight(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Form with 2-Column Responsive Layout */}
            <form onSubmit={handleConfirmReservation} className="p-4 sm:p-5 overflow-y-auto max-h-[84vh] space-y-0">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                
                {/* LEFT COLUMN: Passenger Details, Cabin Class, Alerts, Baggage */}
                <div className="md:col-span-6 space-y-3">
                  {/* Passenger Selection */}
                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-300">Select Passenger *</label>
                      <button
                        type="button"
                        onClick={() => setIsAddingNewCustomer(!isAddingNewCustomer)}
                        className="text-[11px] font-semibold text-blue-400 hover:underline"
                      >
                        {isAddingNewCustomer ? 'Select Existing' : '+ Add New Passenger'}
                      </button>
                    </div>

                    {!isAddingNewCustomer ? (
                      <select
                        value={selectedCustomer?.id || ''}
                        onChange={(e) => {
                          const found = customers.find((c) => c.id === e.target.value);
                          if (found) setSelectedCustomer(found);
                        }}
                        className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      >
                        {customers.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.id} - {c.firstName} {c.lastName} ({c.city})
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div className="space-y-2 pt-1">
                        <div className="flex items-center justify-between pb-1 border-b border-slate-800">
                          <span className="text-[11px] font-semibold text-slate-300">New Passenger Info</span>
                          <button
                            type="button"
                            onClick={() => {
                              setPassportScannerTarget('inline');
                              setIsPassportScannerOpen(true);
                            }}
                            className="text-[10px] font-bold text-amber-300 bg-amber-500/20 hover:bg-amber-500/30 px-2 py-0.5 rounded border border-amber-500/40 flex items-center space-x-1"
                          >
                            <Camera className="w-3 h-3" />
                            <span>Scan Passport</span>
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="First Name *"
                            value={newCusFirstName}
                            onChange={(e) => setNewCusFirstName(e.target.value)}
                            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="Last Name *"
                            value={newCusLastName}
                            onChange={(e) => setNewCusLastName(e.target.value)}
                            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Passport No *"
                            value={newCusPassport}
                            onChange={(e) => setNewCusPassport(e.target.value)}
                            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                          />
                          <input
                            type="text"
                            placeholder="City"
                            value={newCusCity}
                            onChange={(e) => setNewCusCity(e.target.value)}
                            className="px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Class & Seats */}
                  <div className="grid grid-cols-2 gap-2.5 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Cabin Class</label>
                      <select
                        value={classType}
                        onChange={(e) => setClassType(e.target.value as any)}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                      >
                        <option value="Economy">Economy Class (1x)</option>
                        <option value="Premium Economy">Premium Economy (1.4x)</option>
                        <option value="Business">Business Class (2.5x)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">Number of Seats</label>
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={seatCount}
                        onChange={(e) => setSeatCount(Math.max(1, Number(e.target.value)))}
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  {/* Flight Status & Delay Alerts Toggle */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center space-x-1.5 border-b border-slate-800 pb-1.5">
                      <Bell className="w-3.5 h-3.5 text-blue-400" />
                      <span className="text-xs font-bold text-white">Flight Status & Delay Alerts</span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <label className="flex items-center space-x-2 bg-slate-900 p-2 rounded-lg border border-slate-800/80 cursor-pointer hover:border-slate-700">
                        <input
                          type="checkbox"
                          checked={emailAlerts}
                          onChange={(e) => setEmailAlerts(e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-blue-600 bg-slate-950 border-slate-700"
                        />
                        <div className="flex items-center space-x-1 text-[11px] text-slate-200">
                          <Mail className="w-3 h-3 text-blue-400" />
                          <span>Email Alerts</span>
                        </div>
                      </label>

                      <label className="flex items-center space-x-2 bg-slate-900 p-2 rounded-lg border border-slate-800/80 cursor-pointer hover:border-slate-700">
                        <input
                          type="checkbox"
                          checked={smsAlerts}
                          onChange={(e) => setSmsAlerts(e.target.checked)}
                          className="w-3.5 h-3.5 rounded text-blue-600 bg-slate-950 border-slate-700"
                        />
                        <div className="flex items-center space-x-1 text-[11px] text-slate-200">
                          <Smartphone className="w-3 h-3 text-emerald-400" />
                          <span>SMS Alerts</span>
                        </div>
                      </label>
                    </div>

                    {(emailAlerts || smsAlerts) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                        {emailAlerts && (
                          <input
                            type="email"
                            placeholder="Notification Email"
                            value={alertEmail}
                            onChange={(e) => setAlertEmail(e.target.value)}
                            className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                          />
                        )}
                        {smsAlerts && (
                          <input
                            type="text"
                            placeholder="Notification Mobile (+91...)"
                            value={alertPhone}
                            onChange={(e) => setAlertPhone(e.target.value)}
                            className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white"
                          />
                        )}
                      </div>
                    )}
                  </div>

                  {/* Baggage Weight Calculator Tool */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                      <div className="flex items-center space-x-1.5">
                        <Luggage className="w-3.5 h-3.5 text-amber-400" />
                        <span className="text-xs font-bold text-white">Baggage Weight</span>
                      </div>
                      <span className="text-[9px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                        15 kg Free Included
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { kg: 0, label: 'Standard (15kg)', fee: 0 },
                        { kg: 5, label: '+5kg (20kg)', fee: 750 },
                        { kg: 10, label: '+10kg (25kg)', fee: 1400 },
                        { kg: 15, label: '+15kg (30kg)', fee: 2000 },
                        { kg: 25, label: '+25kg (40kg)', fee: 3200 },
                      ].map((tier) => (
                        <button
                          key={tier.kg}
                          type="button"
                          onClick={() => setExtraBaggageKg(tier.kg)}
                          className={`p-1.5 rounded-lg border text-left transition-all ${
                            extraBaggageKg === tier.kg
                              ? 'bg-blue-600/20 border-blue-500 text-white font-bold'
                              : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <div className="text-[10px] truncate">{tier.label}</div>
                          <div className="text-[9px] font-mono text-emerald-400">
                            {tier.fee === 0 ? '₹0' : `+₹${tier.fee.toLocaleString()}`}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* RIGHT COLUMN: Interactive Seat Map, Price Summary, Action Button */}
                <div className="md:col-span-6 space-y-3 flex flex-col justify-between h-full">
                  {/* Interactive Seat Selector */}
                  <SeatSelector
                    classType={classType}
                    seatCount={seatCount}
                    selectedSeats={selectedSeats}
                    onSelectSeats={setSelectedSeats}
                    flightId={bookingFlight?.id || bookingFlight?.flightId}
                    tickets={tickets}
                    currentUser={currentUser}
                    onRequireAuth={onRequireAuth}
                  />

                  {/* Price Breakdown */}
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
                    {(() => {
                      const baseFare = Math.round(bookingFlight.price * (classType === 'Business' ? 2.5 : classType === 'Premium Economy' ? 1.4 : 1)) * seatCount;
                      const baggageFee = getBaggageFee(extraBaggageKg);
                      const seatAddonFee = selectedSeats.reduce((acc, code) => {
                        const rowNum = parseInt(code.substring(0, 2), 10);
                        const col = code.substring(2);
                        if (rowNum <= 3) return acc + 2500;
                        if (rowNum === 6) return acc + 800;
                        if (col === 'A' || col === 'F') return acc + 200;
                        if (col === 'C' || col === 'D') return acc + 150;
                        return acc;
                      }, 0);
                      const grandTotal = baseFare + baggageFee + seatAddonFee;
                      const points = Math.floor(grandTotal / 10);

                      return (
                        <>
                          <div className="flex justify-between text-slate-400 text-[11px]">
                            <span>Base Fare ({classType} × {seatCount}):</span>
                            <span className="font-mono text-slate-200">₹{baseFare.toLocaleString()}</span>
                          </div>
                          {extraBaggageKg > 0 && (
                            <div className="flex justify-between text-amber-300 font-semibold text-[11px]">
                              <span>Extra Baggage (+{extraBaggageKg} kg):</span>
                              <span className="font-mono">+₹{baggageFee.toLocaleString()}</span>
                            </div>
                          )}
                          {seatAddonFee > 0 && (
                            <div className="flex justify-between text-blue-300 font-semibold text-[11px]">
                              <span>Preferred Seat Add-ons:</span>
                              <span className="font-mono">+₹{seatAddonFee.toLocaleString()}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-slate-400 text-[11px]">
                            <span>Assigned Seats:</span>
                            <span className="font-mono text-slate-200">{selectedSeats.join(', ') || 'Auto'}</span>
                          </div>
                          <div className="flex justify-between text-blue-400 font-semibold pt-0.5 text-[11px]">
                            <span className="flex items-center space-x-1">
                              <Sparkles className="w-3 h-3 text-amber-400" />
                              <span>SkyPoints:</span>
                            </span>
                            <span className="font-mono font-bold text-amber-400">+{points} PTS</span>
                          </div>
                          <div className="flex justify-between text-white font-bold pt-1.5 border-t border-slate-800 text-xs sm:text-sm">
                            <span>Total Payable:</span>
                            <span className="font-mono text-emerald-400">₹{grandTotal.toLocaleString()}</span>
                          </div>
                        </>
                      );
                    })()}
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center space-x-2"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>Issue Boarding E-Ticket</span>
                  </button>
                </div>

              </div>
            </form>
          </div>
        </div>
      )}

      {/* ISSUED TICKET BOARDING PASS MODAL */}
      {issuedTicket && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            {/* Header with Congratulations Message */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-blue-600 px-6 py-5 text-white text-center relative">
              <button
                onClick={() => setIssuedTicket(null)}
                className="absolute top-4 right-4 text-white/80 hover:text-white p-1 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-lg">
                <CheckCircle2 className="w-7 h-7 text-white" />
              </div>
              <h3 className="font-extrabold text-xl leading-tight">🎉 Congratulations!</h3>
              <p className="text-xs text-emerald-100 mt-1 font-medium">Your flight booking is confirmed!</p>
            </div>

            {/* Compact Ticket Summary */}
            <div className="p-5 bg-slate-900 space-y-4">
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-mono block">Ticket Number</span>
                    <span className="font-bold font-mono text-amber-400 text-sm">{issuedTicket.ticketId}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      STATUS: CONFIRMED
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-mono block">Passenger</span>
                    <span className="font-bold text-slate-100 text-xs truncate block">{issuedTicket.passengerName}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-mono block">Assigned Seat</span>
                    <span className="font-bold text-amber-400 font-mono text-xs">{issuedTicket.seatNumber || '08A'}</span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-mono block">Airline & Route</span>
                    <span className="font-semibold text-blue-400 text-xs block leading-tight">
                      {issuedTicket.airline} ({issuedTicket.source} → {issuedTicket.destination})
                    </span>
                  </div>

                  <div>
                    <span className="text-slate-400 text-[10px] uppercase font-mono block">Flight Date & Class</span>
                    <span className="font-semibold text-slate-200 text-xs block">
                      {issuedTicket.flightDate} • {issuedTicket.classType}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <span className="text-slate-400 font-mono text-[11px]">Total Paid</span>
                  <span className="font-extrabold text-emerald-400 font-mono text-sm">₹{issuedTicket.totalPrice.toLocaleString()}</span>
                </div>
              </div>

              {/* Actions & Done Button */}
              <div className="space-y-2.5 pt-1">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    id="btn-download-issued-ticket-txt"
                    onClick={() => downloadTicketAsText(issuedTicket)}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all border border-slate-700 flex items-center justify-center space-x-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-blue-400" />
                    <span>Download (.txt)</span>
                  </button>

                  <button
                    id="btn-print-issued-ticket-pdf"
                    onClick={() => printTicketHtml(issuedTicket)}
                    className="py-2.5 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl transition-all border border-slate-700 flex items-center justify-center space-x-1.5"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Print / Save PDF</span>
                  </button>
                </div>

                <button
                  onClick={() => setIssuedTicket(null)}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-extrabold rounded-xl shadow-lg shadow-blue-600/30 transition-all uppercase tracking-wider"
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING COMPARE BAR */}
      {comparedFlightIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-40 bg-slate-900/95 border border-blue-500/50 shadow-2xl rounded-2xl p-3.5 px-6 backdrop-blur-md flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-600 rounded-xl text-white shadow-md shadow-blue-500/30">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs font-bold text-white block">Flight Comparison Overlay</span>
              <span className="text-[11px] text-blue-300 font-mono">{comparedFlightIds.length} of 3 flights pinned</span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              id="btn-open-compare-modal"
              onClick={() => setIsCompareModalOpen(true)}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center space-x-2"
            >
              <Layers className="w-4 h-4" />
              <span>Compare Side-by-Side</span>
            </button>

            <button
              onClick={() => setComparedFlightIds([])}
              className="px-2.5 py-1.5 text-slate-400 hover:text-white text-xs font-semibold hover:bg-slate-800 rounded-lg transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* SIDE-BY-SIDE FLIGHT COMPARISON OVERLAY MODAL */}
      {isCompareModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-5xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/20">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Side-by-Side Flight Comparison</h3>
                  <p className="text-xs text-slate-400">
                    Comparing {comparedFlightIds.length} selected Indian domestic routes
                  </p>
                </div>
              </div>

              <button
                onClick={() => setIsCompareModalOpen(false)}
                className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Comparison Grid */}
            <div className="p-6 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {comparedFlightIds.map((id) => {
                  const flight = flights.find((f) => f.id === id);
                  if (!flight) return null;

                  return (
                    <div
                      key={flight.id}
                      className="bg-slate-950 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4 hover:border-blue-500/40 transition-colors"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                          <div>
                            <span className="font-extrabold text-white text-base block">{flight.airline}</span>
                            <span className="text-[11px] font-mono text-blue-400">{flight.id}</span>
                          </div>
                          <button
                            onClick={() => {
                              const next = comparedFlightIds.filter((cid) => cid !== flight.id);
                              setComparedFlightIds(next);
                              if (next.length === 0) setIsCompareModalOpen(false);
                            }}
                            className="text-xs text-slate-500 hover:text-red-400 font-semibold"
                            title="Remove from comparison"
                          >
                            Remove
                          </button>
                        </div>

                        {/* Price */}
                        <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                          <span className="text-[10px] text-slate-400 block uppercase tracking-wider font-mono">Economy Fare</span>
                          <span className="text-xl font-extrabold text-emerald-400 font-mono">₹{flight.price.toLocaleString()}</span>
                        </div>

                        {/* Route & Times */}
                        <div className="space-y-2 text-xs">
                          <div className="flex justify-between py-1 border-b border-slate-800/60">
                            <span className="text-slate-400">Route:</span>
                            <span className="font-bold text-white">{flight.source} → {flight.destination}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-800/60">
                            <span className="text-slate-400">Departure:</span>
                            <span className="font-mono text-blue-300 font-semibold">{flight.depTime}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-800/60">
                            <span className="text-slate-400">Arrival:</span>
                            <span className="font-mono text-emerald-300 font-semibold">{flight.arrTime}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-800/60">
                            <span className="text-slate-400">Duration:</span>
                            <span className="text-slate-200">{flight.duration}</span>
                          </div>
                          <div className="flex justify-between py-1 border-b border-slate-800/60">
                            <span className="text-slate-400">Stops:</span>
                            <span className="text-emerald-400 font-semibold">{flight.stops}</span>
                          </div>
                        </div>

                        {/* In-flight Amenities */}
                        <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800/60 text-xs space-y-1.5">
                          <span className="text-[11px] font-bold text-slate-300 block mb-1">Included Services:</span>
                          <div className="text-[11px] text-slate-400 space-y-1">
                            <div className="flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>15 kg Check-in Baggage</span>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>7 kg Cabin Hand Bag</span>
                            </div>
                            <div className="flex items-center space-x-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Standard Seat Selection</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          setIsCompareModalOpen(false);
                          handleInitiateBooking(flight);
                        }}
                        className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center space-x-2"
                      >
                        <TicketIcon className="w-4 h-4" />
                        <span>Book {flight.airline}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 text-right">
              <button
                onClick={() => setIsCompareModalOpen(false)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs rounded-xl"
              >
                Close Overlay
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEDICATED ADD PASSENGER MODAL DIALOG */}
      {isAddPassengerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-600/20 text-emerald-400 rounded-xl border border-emerald-500/20">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Add New Passenger</h3>
                  <p className="text-xs text-slate-400">Register customer details for flight tickets</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddPassengerModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleAddNewPassengerSubmit} className="p-6 space-y-4 text-xs">
              {/* Camera Scanner Quick Trigger */}
              <div className="bg-slate-950 p-3 rounded-xl border border-blue-500/30 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Camera className="w-4 h-4 text-amber-400" />
                  <div>
                    <span className="text-xs font-bold text-slate-100 block">AI Passport Camera Scanner</span>
                    <span className="text-[10px] text-slate-400">Scan physical passport page to auto-fill details</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPassportScannerTarget('directory');
                    setIsPassportScannerOpen(true);
                  }}
                  className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold rounded-lg transition-all flex items-center space-x-1"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Scan Page</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">First Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rahul"
                    value={passengerForm.firstName}
                    onChange={(e) => setPassengerForm({ ...passengerForm, firstName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Last Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sharma"
                    value={passengerForm.lastName}
                    onChange={(e) => setPassengerForm({ ...passengerForm, lastName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Passport / Gov ID *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Z9876543"
                    value={passengerForm.passport}
                    onChange={(e) => setPassengerForm({ ...passengerForm, passport: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">City / Origin</label>
                  <input
                    type="text"
                    placeholder="e.g. Delhi"
                    value={passengerForm.city}
                    onChange={(e) => setPassengerForm({ ...passengerForm, city: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 98765 43210"
                    value={passengerForm.phone}
                    onChange={(e) => setPassengerForm({ ...passengerForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. rahul@gmail.com"
                    value={passengerForm.email}
                    onChange={(e) => setPassengerForm({ ...passengerForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Gender</label>
                <div className="flex space-x-3">
                  {(['Male', 'Female', 'Other'] as const).map((g) => (
                    <label key={g} className="flex items-center space-x-1.5 text-slate-300 text-xs cursor-pointer">
                      <input
                        type="radio"
                        name="passengerGender"
                        value={g}
                        checked={passengerForm.gender === g}
                        onChange={() => setPassengerForm({ ...passengerForm, gender: g })}
                        className="text-emerald-500 focus:ring-emerald-500"
                      />
                      <span>{g}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setIsAddPassengerModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl"
                >
                  Cancel
                </button>
                <button
                  id="btn-save-new-passenger"
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/20"
                >
                  Save Passenger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STANDALONE INTERACTIVE CABIN SEAT MAP PREVIEW MODAL */}
      {previewFlightSeats && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden space-y-0">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-950 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl border border-amber-500/20">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Aircraft Cabin Seat Map — {previewFlightSeats.airline} ({previewFlightSeats.id})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Route: {previewFlightSeats.source} → {previewFlightSeats.destination} • Fare: ₹{previewFlightSeats.price.toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewFlightSeats(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <SeatSelector
                classType="Economy"
                seatCount={1}
                selectedSeats={selectedSeats}
                onSelectSeats={setSelectedSeats}
                flightId={previewFlightSeats?.id || previewFlightSeats?.flightId}
                tickets={tickets}
                currentUser={currentUser}
                onRequireAuth={onRequireAuth}
              />

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">
                  Picked Seat: <strong className="text-blue-400 font-mono">{selectedSeats.join(', ') || 'None'}</strong>
                </span>
                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => setPreviewFlightSeats(null)}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const f = previewFlightSeats;
                      const chosenSeats = selectedSeats;
                      setPreviewFlightSeats(null);
                      handleInitiateBooking(f, chosenSeats);
                    }}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-lg shadow-blue-600/20 text-xs flex items-center space-x-1.5"
                  >
                    <TicketIcon className="w-4 h-4" />
                    <span>Proceed to Book Flight</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PASSPORT CAMERA SCANNER MODAL */}
      {isPassportScannerOpen && (
        <PassportCameraScanner
          onCapture={handlePassportScanned}
          onClose={() => setIsPassportScannerOpen(false)}
        />
      )}

      {/* 100% JAVA SWING DESKTOP APPLICATION CODE MODAL */}
      {isJavaSwingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-amber-500/40 rounded-3xl max-w-3xl w-full p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <div className="p-2 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-500/30">
                  <span className="text-xl">☕</span>
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">100% Java Swing Flight Booking Desktop Application</h3>
                  <p className="text-xs text-slate-400">Pure Java Swing (`JFrame`, `JTable`, `JPanel`, `GridBagLayout`) Source Code</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsJavaSwingModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-300">
              <div className="p-3 bg-amber-950/30 border border-amber-500/30 rounded-xl space-y-1">
                <span className="font-bold text-amber-300 block">✓ 100% Native Java Swing Architecture</span>
                <p className="text-[11px] text-slate-300">
                  The complete Java Swing source code is saved in <code className="text-emerald-300 bg-slate-950 px-1 py-0.5 rounded">src/FlightBookingSwingApp.java</code> in this project workspace. It builds a complete desktop application with route filtering, seat grids, and reservation receipts.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-60">
                <pre>{`// Compile and Run Java Swing App locally:
$ javac src/FlightBookingSwingApp.java
$ java -cp src FlightBookingSwingApp

// Native Java Swing Code Snapshot:
import javax.swing.*;
import javax.swing.table.DefaultTableModel;
import java.awt.*;

public class FlightBookingSwingApp extends JFrame {
    private JComboBox<String> sourceCombo;
    private JComboBox<String> destCombo;
    private JTable flightTable;
    private JPanel seatGridPanel;

    public FlightBookingSwingApp() {
        setTitle("IndiSky Flight Booking - 100% Java Swing");
        setSize(950, 700);
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        // Built with 100% Swing (JFrame, JPanel, GridBagLayout, JTable)...
    }
}`}</pre>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-[11px] text-slate-400">
                File Location: <code className="text-blue-400">/src/FlightBookingSwingApp.java</code>
              </span>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(`// Refer to src/FlightBookingSwingApp.java for 100% Java Swing Code`);
                    showToast('Copied Java Swing source reference to clipboard!');
                  }}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs"
                >
                  Copy Snippet
                </button>
                <button
                  type="button"
                  onClick={() => setIsJavaSwingModalOpen(false)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

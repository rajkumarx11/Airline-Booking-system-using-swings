export interface Customer {
  id: string;
  firstName: string;
  lastName: string;
  passport: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  city: string;
}

export interface Flight {
  id: string;
  flightId?: string;
  airline: string;
  source: string;
  destination: string;
  date: string;
  depTime: string;
  arrTime: string;
  duration: string;
  stops: 'Non-stop' | '1 Stop' | '2 Stops' | '3 Stops';
  price: number; // in INR ₹
  availableSeats?: number;
}

export interface Ticket {
  ticketId: string;
  userId?: string;
  flightId: string;
  airline: string;
  source: string;
  destination: string;
  passengerName: string;
  passport: string;
  classType: string;
  seats: number;
  totalPrice: number; // in INR ₹
  bookingDate: string;
  flightDate: string;
  status: 'Confirmed' | 'Cancelled';
  seatNumber?: string;
  emailAlerts?: boolean;
  smsAlerts?: boolean;
  alertPhone?: string;
  alertEmail?: string;
  baggageWeightKg?: number;
  baggageFee?: number;
  pointsEarned?: number;
  paymentId?: string;
  paymentMethod?: string;
  price?: number;
}

export interface UserAccount {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password?: string;
  role: 'Customer' | 'Agent' | 'Admin';
  registeredAt?: string;
}

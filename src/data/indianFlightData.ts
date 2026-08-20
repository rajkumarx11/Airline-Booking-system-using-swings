import { Flight, Customer } from '../types';

export const INITIAL_INDIAN_FLIGHTS: Flight[] = [
  // =========================================================================
  // --- ALL 28 INDIAN STATES & 8 UNION TERRITORIES (COMPLETE COVERAGE) ---
  // =========================================================================

  // 1. ANDHRA PRADESH
  { id: '6E-952', airline: 'IndiGo', source: 'Visakhapatnam (Andhra Pradesh)', destination: 'Bengaluru (Karnataka)', date: '2026-08-15', depTime: '02:00 PM', arrTime: '03:25 PM', duration: '1h 25m', stops: 'Non-stop', price: 3600 },
  { id: '6E-804', airline: 'IndiGo', source: 'Vijayawada (Andhra Pradesh)', destination: 'Hyderabad (Telangana)', date: '2026-08-16', depTime: '07:00 AM', arrTime: '08:10 AM', duration: '1h 10m', stops: 'Non-stop', price: 2850 },
  { id: 'AI-488', airline: 'Air India', source: 'Tirupati (Andhra Pradesh)', destination: 'Delhi (NCR)', date: '2026-08-17', depTime: '10:30 AM', arrTime: '01:10 PM', duration: '2h 40m', stops: 'Non-stop', price: 4900 },

  // 2. ARUNACHAL PRADESH
  { id: '6E-2012', airline: 'IndiGo', source: 'Itanagar / Donyi Polo (Arunachal Pradesh)', destination: 'Kolkata (West Bengal)', date: '2026-08-15', depTime: '11:15 AM', arrTime: '01:05 PM', duration: '1h 50m', stops: 'Non-stop', price: 4200 },
  { id: '9I-602', airline: 'Alliance Air', source: 'Guwahati (Assam)', destination: 'Itanagar (Arunachal Pradesh)', date: '2026-08-18', depTime: '08:30 AM', arrTime: '09:20 AM', duration: '0h 50m', stops: 'Non-stop', price: 2450 },

  // 3. ASSAM
  { id: '6E-601', airline: 'IndiGo', source: 'Kolkata (West Bengal)', destination: 'Guwahati (Assam)', date: '2026-08-15', depTime: '07:10 AM', arrTime: '08:25 AM', duration: '1h 15m', stops: 'Non-stop', price: 3600 },
  { id: 'UK-781', airline: 'Vistara', source: 'Guwahati (Assam)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '04:00 PM', arrTime: '06:35 PM', duration: '2h 35m', stops: 'Non-stop', price: 5900 },
  { id: 'SG-2931', airline: 'SpiceJet', source: 'Guwahati (Assam)', destination: 'Dibrugarh (Assam)', date: '2026-08-17', depTime: '11:00 AM', arrTime: '11:55 AM', duration: '0h 55m', stops: 'Non-stop', price: 2800 },

  // 4. BIHAR
  { id: 'SG-372', airline: 'SpiceJet', source: 'Patna (Bihar)', destination: 'Delhi (NCR)', date: '2026-08-15', depTime: '06:45 PM', arrTime: '08:35 PM', duration: '1h 50m', stops: 'Non-stop', price: 3800 },
  { id: '6E-501', airline: 'IndiGo', source: 'Patna (Bihar)', destination: 'Bengaluru (Karnataka)', date: '2026-08-16', depTime: '08:15 AM', arrTime: '11:00 AM', duration: '2h 45m', stops: 'Non-stop', price: 5600 },
  { id: '6E-241', airline: 'IndiGo', source: 'Gaya (Bihar)', destination: 'Kolkata (West Bengal)', date: '2026-08-19', depTime: '01:30 PM', arrTime: '02:35 PM', duration: '1h 05m', stops: 'Non-stop', price: 3100 },

  // 5. CHHATTISGARH
  { id: '6E-531', airline: 'IndiGo', source: 'Raipur (Chhattisgarh)', destination: 'Hyderabad (Telangana)', date: '2026-08-15', depTime: '08:30 AM', arrTime: '09:55 AM', duration: '1h 25m', stops: 'Non-stop', price: 3500 },
  { id: 'SG-1102', airline: 'SpiceJet', source: 'Raipur (Chhattisgarh)', destination: 'Delhi (NCR)', date: '2026-08-18', depTime: '01:30 PM', arrTime: '03:20 PM', duration: '1h 50m', stops: 'Non-stop', price: 3950 },

  // 6. GOA
  { id: '6E-332', airline: 'IndiGo', source: 'Mumbai (Maharashtra)', destination: 'Goa (Mopa, Goa)', date: '2026-08-15', depTime: '10:15 AM', arrTime: '11:25 AM', duration: '1h 10m', stops: 'Non-stop', price: 3100 },
  { id: '6E-554', airline: 'IndiGo', source: 'Goa (Dabolim, Goa)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '05:30 PM', arrTime: '08:00 PM', duration: '2h 30m', stops: 'Non-stop', price: 5400 },

  // 7. GUJARAT
  { id: 'UK-735', airline: 'Vistara', source: 'Mumbai (Maharashtra)', destination: 'Ahmedabad (Gujarat)', date: '2026-08-15', depTime: '02:45 PM', arrTime: '03:55 PM', duration: '1h 10m', stops: 'Non-stop', price: 3450 },
  { id: 'SG-1014', airline: 'SpiceJet', source: 'Surat (Gujarat)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '07:40 AM', arrTime: '09:20 AM', duration: '1h 40m', stops: 'Non-stop', price: 3900 },
  { id: '6E-812', airline: 'IndiGo', source: 'Vadodara (Gujarat)', destination: 'Bengaluru (Karnataka)', date: '2026-08-17', depTime: '04:15 PM', arrTime: '06:20 PM', duration: '2h 05m', stops: 'Non-stop', price: 4100 },

  // 8. HARYANA (Served via Hisar / Delhi Airport region)
  { id: '9I-501', airline: 'Alliance Air', source: 'Hisar (Haryana)', destination: 'Chandigarh (UT)', date: '2026-08-18', depTime: '09:00 AM', arrTime: '09:45 AM', duration: '0h 45m', stops: 'Non-stop', price: 1990 },

  // 9. HIMACHAL PRADESH
  { id: '9I-805', airline: 'Alliance Air', source: 'Delhi (NCR)', destination: 'Shimla (Himachal Pradesh)', date: '2026-08-15', depTime: '07:15 AM', arrTime: '08:25 AM', duration: '1h 10m', stops: 'Non-stop', price: 3800 },
  { id: 'SG-2191', airline: 'SpiceJet', source: 'Delhi (NCR)', destination: 'Dharamshala (Himachal Pradesh)', date: '2026-08-16', depTime: '08:30 AM', arrTime: '09:50 AM', duration: '1h 20m', stops: 'Non-stop', price: 4300 },
  { id: '9I-807', airline: 'Alliance Air', source: 'Delhi (NCR)', destination: 'Kullu Manali (Himachal Pradesh)', date: '2026-08-19', depTime: '06:45 AM', arrTime: '08:10 AM', duration: '1h 25m', stops: 'Non-stop', price: 4600 },

  // 10. JHARKHAND
  { id: 'UK-854', airline: 'Vistara', source: 'Ranchi (Jharkhand)', destination: 'Delhi (NCR)', date: '2026-08-15', depTime: '04:10 PM', arrTime: '06:05 PM', duration: '1h 55m', stops: 'Non-stop', price: 4400 },
  { id: '6E-941', airline: 'IndiGo', source: 'Ranchi (Jharkhand)', destination: 'Kolkata (West Bengal)', date: '2026-08-17', depTime: '09:10 AM', arrTime: '10:15 AM', duration: '1h 05m', stops: 'Non-stop', price: 2900 },
  { id: '6E-7901', airline: 'IndiGo', source: 'Deoghar (Jharkhand)', destination: 'Bengaluru (Karnataka)', date: '2026-08-20', depTime: '01:15 PM', arrTime: '03:45 PM', duration: '2h 30m', stops: 'Non-stop', price: 4700 },

  // 11. KARNATAKA
  { id: 'AI-803', airline: 'Air India', source: 'Delhi (NCR)', destination: 'Bengaluru (Karnataka)', date: '2026-08-15', depTime: '09:15 AM', arrTime: '12:00 PM', duration: '2h 45m', stops: 'Non-stop', price: 5800 },
  { id: 'QP-1102', airline: 'Akasa Air', source: 'Mumbai (Maharashtra)', destination: 'Bengaluru (Karnataka)', date: '2026-08-15', depTime: '07:00 AM', arrTime: '08:40 AM', duration: '1h 40m', stops: 'Non-stop', price: 3990 },
  { id: '6E-651', airline: 'IndiGo', source: 'Mangalore (Karnataka)', destination: 'Mumbai (Maharashtra)', date: '2026-08-16', depTime: '01:30 PM', arrTime: '03:00 PM', duration: '1h 30m', stops: 'Non-stop', price: 3650 },

  // 12. KERALA
  { id: 'I5-721', airline: 'AirAsia India', source: 'Delhi (NCR)', destination: 'Kochi (Kerala)', date: '2026-08-15', depTime: '04:15 AM', arrTime: '07:25 AM', duration: '3h 10m', stops: 'Non-stop', price: 4950 },
  { id: 'AI-423', airline: 'Air India', source: 'Thiruvananthapuram (Kerala)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '06:15 PM', arrTime: '09:35 PM', duration: '3h 20m', stops: 'Non-stop', price: 5900 },
  { id: '6E-892', airline: 'IndiGo', source: 'Kozhikode (Kerala)', destination: 'Bengaluru (Karnataka)', date: '2026-08-18', depTime: '10:00 AM', arrTime: '11:05 AM', duration: '1h 05m', stops: 'Non-stop', price: 2900 },

  // 13. MADHYA PRADESH
  { id: 'AI-634', airline: 'Air India', source: 'Bhopal (Madhya Pradesh)', destination: 'Mumbai (Maharashtra)', date: '2026-08-15', depTime: '11:15 AM', arrTime: '12:45 PM', duration: '1h 30m', stops: 'Non-stop', price: 4100 },
  { id: '6E-882', airline: 'IndiGo', source: 'Indore (Madhya Pradesh)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '03:30 PM', arrTime: '05:00 PM', duration: '1h 30m', stops: 'Non-stop', price: 3700 },
  { id: 'SG-2981', airline: 'SpiceJet', source: 'Gwalior (Madhya Pradesh)', destination: 'Delhi (NCR)', date: '2026-08-19', depTime: '02:00 PM', arrTime: '03:00 PM', duration: '1h 00m', stops: 'Non-stop', price: 2800 },

  // 14. MAHARASHTRA
  { id: '6E-204', airline: 'IndiGo', source: 'Delhi (NCR)', destination: 'Mumbai (Maharashtra)', date: '2026-08-15', depTime: '06:00 AM', arrTime: '08:10 AM', duration: '2h 10m', stops: 'Non-stop', price: 4500 },
  { id: 'QP-1351', airline: 'Akasa Air', source: 'Bengaluru (Karnataka)', destination: 'Pune (Maharashtra)', date: '2026-08-16', depTime: '03:20 PM', arrTime: '04:45 PM', duration: '1h 25m', stops: 'Non-stop', price: 3750 },
  { id: '6E-6121', airline: 'IndiGo', source: 'Nagpur (Maharashtra)', destination: 'Mumbai (Maharashtra)', date: '2026-08-18', depTime: '08:45 AM', arrTime: '10:10 AM', duration: '1h 25m', stops: 'Non-stop', price: 3500 },

  // 15. MANIPUR
  { id: 'I5-881', airline: 'AirAsia India', source: 'Imphal (Manipur)', destination: 'Guwahati (Assam)', date: '2026-08-15', depTime: '10:20 AM', arrTime: '11:15 AM', duration: '0h 55m', stops: 'Non-stop', price: 3100 },
  { id: '6E-893', airline: 'IndiGo', source: 'Imphal (Manipur)', destination: 'Kolkata (West Bengal)', date: '2026-08-17', depTime: '02:30 PM', arrTime: '03:45 PM', duration: '1h 15m', stops: 'Non-stop', price: 3600 },

  // 16. MEGHALAYA
  { id: '9I-741', airline: 'Alliance Air', source: 'Shillong (Meghalaya)', destination: 'Kolkata (West Bengal)', date: '2026-08-15', depTime: '02:00 PM', arrTime: '03:40 PM', duration: '1h 40m', stops: 'Non-stop', price: 3800 },
  { id: '6E-6211', airline: 'IndiGo', source: 'Shillong (Meghalaya)', destination: 'Delhi (NCR)', date: '2026-08-18', depTime: '11:30 AM', arrTime: '02:10 PM', duration: '2h 40m', stops: 'Non-stop', price: 5200 },

  // 17. MIZORAM
  { id: '9I-752', airline: 'Alliance Air', source: 'Aizawl / Lengpui (Mizoram)', destination: 'Kolkata (West Bengal)', date: '2026-08-16', depTime: '12:00 PM', arrTime: '01:30 PM', duration: '1h 30m', stops: 'Non-stop', price: 3950 },
  { id: '6E-2051', airline: 'IndiGo', source: 'Aizawl (Mizoram)', destination: 'Guwahati (Assam)', date: '2026-08-19', depTime: '03:15 PM', arrTime: '04:10 PM', duration: '0h 55m', stops: 'Non-stop', price: 2900 },

  // 18. NAGALAND
  { id: '6E-6182', airline: 'IndiGo', source: 'Dimapur (Nagaland)', destination: 'Kolkata (West Bengal)', date: '2026-08-16', depTime: '01:45 PM', arrTime: '03:00 PM', duration: '1h 15m', stops: 'Non-stop', price: 3700 },
  { id: 'AI-710', airline: 'Air India', source: 'Dimapur (Nagaland)', destination: 'Guwahati (Assam)', date: '2026-08-20', depTime: '10:00 AM', arrTime: '10:50 AM', duration: '0h 50m', stops: 'Non-stop', price: 2600 },

  // 19. ODISHA
  { id: '6E-711', airline: 'IndiGo', source: 'Bhubaneswar (Odisha)', destination: 'Kolkata (West Bengal)', date: '2026-08-15', depTime: '09:00 AM', arrTime: '10:05 AM', duration: '1h 05m', stops: 'Non-stop', price: 2950 },
  { id: 'AI-778', airline: 'Air India', source: 'Bhubaneswar (Odisha)', destination: 'Delhi (NCR)', date: '2026-08-17', depTime: '12:00 PM', arrTime: '02:15 PM', duration: '2h 15m', stops: 'Non-stop', price: 4800 },
  { id: 'SG-3101', airline: 'SpiceJet', source: 'Jharsuguda (Odisha)', destination: 'Bengaluru (Karnataka)', date: '2026-08-21', depTime: '02:20 PM', arrTime: '04:30 PM', duration: '2h 10m', stops: 'Non-stop', price: 4100 },

  // 20. PUNJAB
  { id: '6E-904', airline: 'IndiGo', source: 'Delhi (NCR)', destination: 'Amritsar (Punjab)', date: '2026-08-15', depTime: '04:50 PM', arrTime: '05:55 PM', duration: '1h 05m', stops: 'Non-stop', price: 3100 },
  { id: '6E-718', airline: 'IndiGo', source: 'Amritsar (Punjab)', destination: 'Mumbai (Maharashtra)', date: '2026-08-17', depTime: '06:30 PM', arrTime: '09:10 PM', duration: '2h 40m', stops: 'Non-stop', price: 5200 },

  // 21. RAJASTHAN
  { id: '9I-843', airline: 'Alliance Air', source: 'Delhi (NCR)', destination: 'Jaipur (Rajasthan)', date: '2026-08-15', depTime: '01:15 PM', arrTime: '02:15 PM', duration: '1h 00m', stops: 'Non-stop', price: 3200 },
  { id: 'AI-471', airline: 'Air India', source: 'Udaipur (Rajasthan)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '04:45 PM', arrTime: '06:05 PM', duration: '1h 20m', stops: 'Non-stop', price: 4200 },
  { id: 'SG-2983', airline: 'SpiceJet', source: 'Jodhpur (Rajasthan)', destination: 'Mumbai (Maharashtra)', date: '2026-08-18', depTime: '11:10 AM', arrTime: '01:00 PM', duration: '1h 50m', stops: 'Non-stop', price: 4500 },

  // 22. SIKKIM
  { id: 'SG-3321', airline: 'SpiceJet', source: 'Gangtok / Pakyong (Sikkim)', destination: 'Kolkata (West Bengal)', date: '2026-08-16', depTime: '12:30 PM', arrTime: '01:40 PM', duration: '1h 10m', stops: 'Non-stop', price: 4800 },
  { id: 'SG-3322', airline: 'SpiceJet', source: 'Kolkata (West Bengal)', destination: 'Gangtok / Pakyong (Sikkim)', date: '2026-08-19', depTime: '10:30 AM', arrTime: '11:45 AM', duration: '1h 15m', stops: 'Non-stop', price: 4950 },

  // 23. TAMIL NADU
  { id: '6E-512', airline: 'IndiGo', source: 'Kolkata (West Bengal)', destination: 'Chennai (Tamil Nadu)', date: '2026-08-15', depTime: '09:30 AM', arrTime: '11:55 AM', duration: '2h 25m', stops: 'Non-stop', price: 4200 },
  { id: 'QP-1402', airline: 'Akasa Air', source: 'Coimbatore (Tamil Nadu)', destination: 'Chennai (Tamil Nadu)', date: '2026-08-16', depTime: '10:45 AM', arrTime: '11:45 AM', duration: '1h 00m', stops: 'Non-stop', price: 2850 },
  { id: '6E-728', airline: 'IndiGo', source: 'Madurai (Tamil Nadu)', destination: 'Chennai (Tamil Nadu)', date: '2026-08-17', depTime: '12:10 PM', arrTime: '01:15 PM', duration: '1h 05m', stops: 'Non-stop', price: 2750 },

  // 24. TELANGANA
  { id: 'AI-502', airline: 'Air India', source: 'Hyderabad (Telangana)', destination: 'Delhi (NCR)', date: '2026-08-15', depTime: '07:10 PM', arrTime: '09:25 PM', duration: '2h 15m', stops: 'Non-stop', price: 4800 },
  { id: '2T-102', airline: 'Trujet', source: 'Hyderabad (Telangana)', destination: 'Chennai (Tamil Nadu)', date: '2026-08-16', depTime: '08:45 AM', arrTime: '10:05 AM', duration: '1h 20m', stops: 'Non-stop', price: 2990 },

  // 25. TRIPURA
  { id: '6E-802', airline: 'IndiGo', source: 'Agartala (Tripura)', destination: 'Kolkata (West Bengal)', date: '2026-08-15', depTime: '08:15 AM', arrTime: '09:10 AM', duration: '0h 55m', stops: 'Non-stop', price: 2900 },
  { id: 'AI-734', airline: 'Air India', source: 'Agartala (Tripura)', destination: 'Guwahati (Assam)', date: '2026-08-18', depTime: '01:10 PM', arrTime: '02:00 PM', duration: '0h 50m', stops: 'Non-stop', price: 2500 },

  // 26. UTTAR PRADESH
  { id: 'AI-812', airline: 'Air India', source: 'Lucknow (Uttar Pradesh)', destination: 'Delhi (NCR)', date: '2026-08-15', depTime: '08:20 AM', arrTime: '09:30 AM', duration: '1h 10m', stops: 'Non-stop', price: 3300 },
  { id: '6E-229', airline: 'IndiGo', source: 'Varanasi (Uttar Pradesh)', destination: 'Mumbai (Maharashtra)', date: '2026-08-16', depTime: '01:40 PM', arrTime: '03:55 PM', duration: '2h 15m', stops: 'Non-stop', price: 4600 },
  { id: '6E-108', airline: 'IndiGo', source: 'Ayodhya (Uttar Pradesh)', destination: 'Delhi (NCR)', date: '2026-08-17', depTime: '11:15 AM', arrTime: '12:35 PM', duration: '1h 20m', stops: 'Non-stop', price: 3400 },
  { id: 'QP-1901', airline: 'Akasa Air', source: 'Ayodhya (Uttar Pradesh)', destination: 'Mumbai (Maharashtra)', date: '2026-08-18', depTime: '03:40 PM', arrTime: '05:50 PM', duration: '2h 10m', stops: 'Non-stop', price: 4500 },

  // 27. UTTARAKHAND
  { id: 'AI-962', airline: 'Air India', source: 'Dehradun (Uttarakhand)', destination: 'Mumbai (Maharashtra)', date: '2026-08-15', depTime: '03:15 PM', arrTime: '05:35 PM', duration: '2h 20m', stops: 'Non-stop', price: 5100 },
  { id: 'UK-912', airline: 'Vistara', source: 'Dehradun (Uttarakhand)', destination: 'Delhi (NCR)', date: '2026-08-17', depTime: '10:30 AM', arrTime: '11:25 AM', duration: '0h 55m', stops: 'Non-stop', price: 3100 },

  // 28. WEST BENGAL
  { id: 'SG-8169', airline: 'SpiceJet', source: 'Delhi (NCR)', destination: 'Kolkata (West Bengal)', date: '2026-08-15', depTime: '05:45 PM', arrTime: '08:00 PM', duration: '2h 15m', stops: 'Non-stop', price: 3890 },
  { id: 'SG-2935', airline: 'SpiceJet', source: 'Guwahati (Assam)', destination: 'Bagdogra (West Bengal)', date: '2026-08-16', depTime: '11:00 AM', arrTime: '11:50 AM', duration: '0h 50m', stops: 'Non-stop', price: 2800 },

  // -------------------------------------------------------------------------
  // --- UNION TERRITORIES (COMPLETE COVERAGE) ---
  // -------------------------------------------------------------------------

  // UT 1: ANDAMAN & NICOBAR ISLANDS
  { id: '6E-284', airline: 'IndiGo', source: 'Port Blair (Andaman & Nicobar)', destination: 'Chennai (Tamil Nadu)', date: '2026-08-15', depTime: '11:30 AM', arrTime: '01:45 PM', duration: '2h 15m', stops: 'Non-stop', price: 7200 },
  { id: 'AI-485', airline: 'Air India', source: 'Port Blair (Andaman & Nicobar)', destination: 'Kolkata (West Bengal)', date: '2026-08-18', depTime: '04:45 PM', arrTime: '07:00 PM', duration: '2h 15m', stops: 'Non-stop', price: 7400 },

  // UT 2: CHANDIGARH
  { id: 'UK-622', airline: 'Vistara', source: 'Chandigarh (UT)', destination: 'Bengaluru (Karnataka)', date: '2026-08-15', depTime: '10:30 AM', arrTime: '01:25 PM', duration: '2h 55m', stops: 'Non-stop', price: 6100 },
  { id: 'UK-821', airline: 'Vistara', source: 'Chandigarh (UT)', destination: 'Mumbai (Maharashtra)', date: '2026-08-17', depTime: '05:15 PM', arrTime: '07:35 PM', duration: '2h 20m', stops: 'Non-stop', price: 5300 },

  // UT 3: DADRA & NAGAR HAVELI AND DAMAN & DIU
  { id: '9I-301', airline: 'Alliance Air', source: 'Diu (Daman & Diu)', destination: 'Ahmedabad (Gujarat)', date: '2026-08-16', depTime: '01:10 PM', arrTime: '02:10 PM', duration: '1h 00m', stops: 'Non-stop', price: 2300 },

  // UT 4: DELHI (NATIONAL CAPITAL TERRITORY)
  { id: 'AI-101', airline: 'Air India', source: 'Delhi (NCR)', destination: 'New York (JFK, USA)', date: '2026-08-15', depTime: '01:30 AM', arrTime: '07:25 AM', duration: '15h 25m', stops: 'Non-stop', price: 74000 },
  { id: '6E-481', airline: 'IndiGo', source: 'Delhi (NCR)', destination: 'Hyderabad (Telangana)', date: '2026-08-16', depTime: '11:30 AM', arrTime: '01:45 PM', duration: '2h 15m', stops: 'Non-stop', price: 4700 },

  // UT 5: JAMMU & KASHMIR
  { id: '6E-415', airline: 'IndiGo', source: 'Delhi (NCR)', destination: 'Srinagar (Jammu & Kashmir)', date: '2026-08-15', depTime: '08:00 AM', arrTime: '09:30 AM', duration: '1h 30m', stops: 'Non-stop', price: 4800 },
  { id: 'SG-124', airline: 'SpiceJet', source: 'Jammu (Jammu & Kashmir)', destination: 'Delhi (NCR)', date: '2026-08-16', depTime: '09:40 AM', arrTime: '11:00 AM', duration: '1h 20m', stops: 'Non-stop', price: 3400 },

  // UT 6: LADAKH
  { id: 'AI-440', airline: 'Air India', source: 'Delhi (NCR)', destination: 'Leh (Ladakh)', date: '2026-08-15', depTime: '05:30 AM', arrTime: '06:55 AM', duration: '1h 25m', stops: 'Non-stop', price: 6900 },
  { id: '6E-782', airline: 'IndiGo', source: 'Leh (Ladakh)', destination: 'Delhi (NCR)', date: '2026-08-18', depTime: '02:00 PM', arrTime: '03:25 PM', duration: '1h 25m', stops: 'Non-stop', price: 6800 },

  // UT 7: LAKSHADWEEP
  { id: '9I-108', airline: 'Alliance Air', source: 'Kochi (Kerala)', destination: 'Agatti Island (Lakshadweep)', date: '2026-08-16', depTime: '10:00 AM', arrTime: '11:25 AM', duration: '1h 25m', stops: 'Non-stop', price: 5800 },
  { id: '9I-109', airline: 'Alliance Air', source: 'Agatti Island (Lakshadweep)', destination: 'Kochi (Kerala)', date: '2026-08-19', depTime: '12:00 PM', arrTime: '01:25 PM', duration: '1h 25m', stops: 'Non-stop', price: 5900 },

  // UT 8: PUDUCHERRY
  { id: '6E-7101', airline: 'IndiGo', source: 'Puducherry (UT)', destination: 'Hyderabad (Telangana)', date: '2026-08-17', depTime: '02:15 PM', arrTime: '03:45 PM', duration: '1h 30m', stops: 'Non-stop', price: 3200 },
  { id: '6E-7102', airline: 'IndiGo', source: 'Bengaluru (Karnataka)', destination: 'Puducherry (UT)', date: '2026-08-20', depTime: '11:00 AM', arrTime: '12:00 PM', duration: '1h 00m', stops: 'Non-stop', price: 2600 },

  // =========================================================================
  // --- WORLDWIDE / INTERNATIONAL FLIGHTS (GLOBAL CONTINENTS) ---
  // =========================================================================

  // UNITED STATES & CANADA (NORTH AMERICA)
  { id: 'UA-82', airline: 'United Airlines', source: 'Delhi (NCR)', destination: 'New York (EWR, USA)', date: '2026-08-15', depTime: '11:35 PM', arrTime: '04:55 AM', duration: '15h 50m', stops: 'Non-stop', price: 78500 },
  { id: 'AI-173', airline: 'Air India', source: 'Delhi (NCR)', destination: 'San Francisco (SFO, USA)', date: '2026-08-16', depTime: '04:00 AM', arrTime: '06:00 AM', duration: '15h 30m', stops: 'Non-stop', price: 82000 },
  { id: 'AI-187', airline: 'Air India', source: 'Delhi (NCR)', destination: 'Toronto (Canada)', date: '2026-08-17', depTime: '03:15 AM', arrTime: '08:45 AM', duration: '15h 00m', stops: 'Non-stop', price: 89000 },
  { id: 'AC-43', airline: 'Air Canada', source: 'Delhi (NCR)', destination: 'Vancouver (Canada)', date: '2026-08-18', depTime: '11:10 PM', arrTime: '06:40 AM', duration: '14h 00m', stops: 'Non-stop', price: 92000 },
  { id: 'DL-107', airline: 'Delta Air Lines', source: 'London (UK)', destination: 'Atlanta (USA)', date: '2026-08-20', depTime: '02:25 PM', arrTime: '06:50 PM', duration: '9h 25m', stops: 'Non-stop', price: 67000 },

  // EUROPE & UNITED KINGDOM
  { id: 'BA-142', airline: 'British Airways', source: 'Delhi (NCR)', destination: 'London (LHR, UK)', date: '2026-08-15', depTime: '03:15 AM', arrTime: '07:40 AM', duration: '8h 55m', stops: 'Non-stop', price: 58000 },
  { id: 'LH-761', airline: 'Lufthansa', source: 'Delhi (NCR)', destination: 'Frankfurt (Germany)', date: '2026-08-16', depTime: '03:30 AM', arrTime: '08:00 AM', duration: '8h 00m', stops: 'Non-stop', price: 52000 },
  { id: 'AF-225', airline: 'Air France', source: 'Delhi (NCR)', destination: 'Paris (France)', date: '2026-08-17', depTime: '11:55 PM', arrTime: '05:05 AM', duration: '8h 40m', stops: 'Non-stop', price: 56000 },
  { id: 'LX-147', airline: 'Swiss International', source: 'Mumbai (Maharashtra)', destination: 'Zurich (Switzerland)', date: '2026-08-18', depTime: '01:25 AM', arrTime: '06:25 AM', duration: '8h 30m', stops: 'Non-stop', price: 59000 },
  { id: 'KL-872', airline: 'KLM Royal Dutch', source: 'Delhi (NCR)', destination: 'Amsterdam (Netherlands)', date: '2026-08-19', depTime: '03:10 AM', arrTime: '08:30 AM', duration: '8h 50m', stops: 'Non-stop', price: 57000 },
  { id: 'AZ-769', airline: 'ITA Airways', source: 'Delhi (NCR)', destination: 'Rome (Italy)', date: '2026-08-20', depTime: '03:50 AM', arrTime: '08:45 AM', duration: '8h 25m', stops: 'Non-stop', price: 53000 },
  { id: 'IB-6800', airline: 'Iberia', source: 'London (UK)', destination: 'Madrid (Spain)', date: '2026-08-21', depTime: '11:00 AM', arrTime: '02:20 PM', duration: '2h 20m', stops: 'Non-stop', price: 14500 },

  // MIDDLE EAST
  { id: 'EK-501', airline: 'Emirates', source: 'Mumbai (Maharashtra)', destination: 'Dubai (UAE)', date: '2026-08-15', depTime: '04:30 AM', arrTime: '06:00 AM', duration: '3h 30m', stops: 'Non-stop', price: 18500 },
  { id: 'QR-571', airline: 'Qatar Airways', source: 'Delhi (NCR)', destination: 'Doha (Qatar)', date: '2026-08-15', depTime: '03:40 AM', arrTime: '05:25 AM', duration: '3h 15m', stops: 'Non-stop', price: 21500 },
  { id: 'EY-205', airline: 'Etihad Airways', source: 'Mumbai (Maharashtra)', destination: 'Abu Dhabi (UAE)', date: '2026-08-16', depTime: '04:20 AM', arrTime: '06:00 AM', duration: '3h 10m', stops: 'Non-stop', price: 17200 },
  { id: 'SV-759', airline: 'Saudia', source: 'Delhi (NCR)', destination: 'Riyadh (Saudi Arabia)', date: '2026-08-17', depTime: '08:45 PM', arrTime: '11:15 PM', duration: '5h 00m', stops: 'Non-stop', price: 22000 },
  { id: 'WY-242', airline: 'Oman Air', source: 'Delhi (NCR)', destination: 'Muscat (Oman)', date: '2026-08-18', depTime: '03:50 PM', arrTime: '05:35 PM', duration: '3h 15m', stops: 'Non-stop', price: 16800 },
  { id: 'TK-717', airline: 'Turkish Airlines', source: 'Delhi (NCR)', destination: 'Istanbul (Turkey)', date: '2026-08-19', depTime: '06:15 AM', arrTime: '10:35 AM', duration: '6h 50m', stops: 'Non-stop', price: 44000 },

  // EAST & SOUTH EAST ASIA
  { id: 'SQ-421', airline: 'Singapore Airlines', source: 'Mumbai (Maharashtra)', destination: 'Singapore', date: '2026-08-15', depTime: '11:45 PM', arrTime: '07:40 AM', duration: '5h 25m', stops: 'Non-stop', price: 24900 },
  { id: 'TG-316', airline: 'Thai Airways', source: 'Delhi (NCR)', destination: 'Bangkok (Thailand)', date: '2026-08-16', depTime: '11:30 PM', arrTime: '05:15 AM', duration: '4h 15m', stops: 'Non-stop', price: 19500 },
  { id: 'JL-740', airline: 'Japan Airlines', source: 'Delhi (NCR)', destination: 'Tokyo (Japan)', date: '2026-08-17', depTime: '07:05 PM', arrTime: '06:55 AM', duration: '8h 20m', stops: 'Non-stop', price: 62000 },
  { id: 'KE-656', airline: 'Korean Air', source: 'Delhi (NCR)', destination: 'Seoul (South Korea)', date: '2026-08-18', depTime: '07:40 PM', arrTime: '06:10 AM', duration: '7h 00m', stops: 'Non-stop', price: 51000 },
  { id: 'CX-694', airline: 'Cathay Pacific', source: 'Delhi (NCR)', destination: 'Hong Kong', date: '2026-08-19', depTime: '11:00 PM', arrTime: '06:55 AM', duration: '5h 25m', stops: 'Non-stop', price: 34000 },
  { id: '6E-1701', airline: 'IndiGo', source: 'Delhi (NCR)', destination: 'Male (Maldives)', date: '2026-08-20', depTime: '10:00 AM', arrTime: '01:45 PM', duration: '3h 45m', stops: 'Non-stop', price: 16500 },
  { id: 'VN-978', airline: 'Vietnam Airlines', source: 'Delhi (NCR)', destination: 'Hanoi (Vietnam)', date: '2026-08-21', depTime: '11:35 PM', arrTime: '05:15 AM', duration: '4h 10m', stops: 'Non-stop', price: 21500 },

  // AUSTRALIA & NEW ZEALAND
  { id: 'QF-68', airline: 'Qantas', source: 'Bengaluru (Karnataka)', destination: 'Sydney (Australia)', date: '2026-08-16', depTime: '06:15 PM', arrTime: '09:30 AM', duration: '11h 45m', stops: 'Non-stop', price: 68000 },
  { id: 'AI-302', airline: 'Air India', source: 'Delhi (NCR)', destination: 'Sydney (Australia)', date: '2026-08-18', depTime: '01:45 PM', arrTime: '07:20 AM', duration: '12h 05m', stops: 'Non-stop', price: 65000 },
  { id: 'NZ-102', airline: 'Air New Zealand', source: 'Singapore', destination: 'Auckland (New Zealand)', date: '2026-08-21', depTime: '08:50 PM', arrTime: '11:45 AM', duration: '9h 55m', stops: 'Non-stop', price: 78000 },

  // AFRICA & ISLANDS
  { id: 'ET-687', airline: 'Ethiopian Airlines', source: 'Delhi (NCR)', destination: 'Addis Ababa (Ethiopia)', date: '2026-08-17', depTime: '02:30 AM', arrTime: '06:30 AM', duration: '6h 30m', stops: 'Non-stop', price: 41000 },
  { id: 'MK-749', airline: 'Air Mauritius', source: 'Mumbai (Maharashtra)', destination: 'Mauritius', date: '2026-08-19', depTime: '05:45 AM', arrTime: '10:15 AM', duration: '6h 00m', stops: 'Non-stop', price: 39500 },
  { id: 'MS-969', airline: 'EgyptAir', source: 'Mumbai (Maharashtra)', destination: 'Cairo (Egypt)', date: '2026-08-22', depTime: '02:00 AM', arrTime: '05:45 AM', duration: '6h 15m', stops: 'Non-stop', price: 38000 }
];

export const INITIAL_CUSTOMERS: Customer[] = [
  { id: 'CS001', firstName: 'Aarav', lastName: 'Sharma', passport: 'P9283412', email: 'aarav.sharma@gmail.com', phone: '+91 98765 43210', gender: 'Male', city: 'Delhi (NCR)' },
  { id: 'CS002', firstName: 'Priya', lastName: 'Patel', passport: 'K8391024', email: 'priya.patel@yahoo.com', phone: '+91 98123 45678', gender: 'Female', city: 'Mumbai (Maharashtra)' },
  { id: 'CS003', firstName: 'Rohan', lastName: 'Verma', passport: 'A1029384', email: 'rohan.v@outlook.com', phone: '+91 99887 76655', gender: 'Male', city: 'Bengaluru (Karnataka)' },
  { id: 'CS004', firstName: 'Ananya', lastName: 'Deshmukh', passport: 'Z9182374', email: 'ananya.d@gmail.com', phone: '+91 97654 32109', gender: 'Female', city: 'Pune (Maharashtra)' },
  { id: 'CS005', firstName: 'Kabir', lastName: 'Sengupta', passport: 'M4019283', email: 'kabir.s@gmail.com', phone: '+91 91234 56789', gender: 'Male', city: 'Kolkata (West Bengal)' },
  { id: 'CS006', firstName: 'Sophia', lastName: 'Williams', passport: 'US9810234', email: 'sophia.w@gmail.com', phone: '+1 415 892 1042', gender: 'Female', city: 'New York (USA)' },
  { id: 'CS007', firstName: 'Mohammed', lastName: 'Al-Mansoor', passport: 'UAE881023', email: 'm.almansoor@dubai.ae', phone: '+971 50 123 4567', gender: 'Male', city: 'Dubai (UAE)' },
];

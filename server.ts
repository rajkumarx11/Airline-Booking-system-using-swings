import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import crypto from 'crypto';
import {
  connectToDatabase,
  getDatabase,
  getFlightsCollection,
  getTicketsCollection,
  getCustomersCollection,
  getUsersCollection,
  getPaymentsCollection,
  seedDatabaseIfEmpty,
} from './server/db';
import { INITIAL_INDIAN_FLIGHTS, INITIAL_CUSTOMERS } from './src/data/indianFlightData';
import { Flight, Customer, Ticket, UserAccount } from './src/types';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// CORS & JSON Middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});
app.use(express.json());

// Initialize MongoDB & Seed Initial Data on Server Launch
connectToDatabase().then(async ({ isConnected, error }) => {
  if (isConnected) {
    await seedDatabaseIfEmpty(INITIAL_INDIAN_FLIGHTS, INITIAL_CUSTOMERS);
  } else {
    console.log(`Server started in Fallback mode. MongoDB Notice: ${error}`);
  }
});

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function validatePasswordStrength(password: string): string | null {
  if (!password || password.length < 6) return 'Password must be at least 6 characters long.';
  if (!/[A-Z]/.test(password)) return 'Password must contain at least 1 uppercase letter (A-Z).';
  if (!/[a-z]/.test(password)) return 'Password must contain at least 1 lowercase letter (a-z).';
  if (!/[0-9!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) return 'Password must contain at least 1 number or special character.';
  return null;
}

// --- API ROUTES ---

// 0. Base Root & API Info Endpoints
app.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    message: 'Airline Booking Express Server API',
    endpoints: ['/api', '/api/db-status', '/api/flights', '/api/tickets', '/api/customers', '/api/users', '/api/payments'],
  });
});

app.get('/api', async (_req: Request, res: Response) => {
  const { isConnected } = await connectToDatabase();
  res.json({
    status: 'online',
    mongoDBConnected: isConnected,
    message: 'SkyBooking Airlines API Service is running',
    availableEndpoints: {
      dbStatus: '/api/db-status',
      flights: '/api/flights',
      tickets: '/api/tickets',
      customers: '/api/customers',
      users: '/api/users',
      payments: '/api/payments',
      seed: '/api/seed (POST)',
    },
  });
});

// 1. Health & Database Connection Status
app.get('/api/db-status', async (_req: Request, res: Response) => {
  const { isConnected, error } = await connectToDatabase();
  const db = getDatabase();

  if (isConnected && db) {
    const flightsCount = await db.collection('flights').countDocuments();
    const ticketsCount = await db.collection('tickets').countDocuments();
    const customersCount = await db.collection('customers').countDocuments();
    const usersCount = await db.collection('users').countDocuments();
    const paymentsCount = await db.collection('payments').countDocuments();

    res.json({
      connected: true,
      databaseName: db.databaseName,
      counts: {
        flights: flightsCount,
        tickets: ticketsCount,
        customers: customersCount,
        users: usersCount,
        payments: paymentsCount,
      },
    });
  } else {
    res.json({
      connected: false,
      error: error || 'MongoDB is not connected',
    });
  }
});

// 2. Database Manual Seed Endpoint
app.post('/api/seed', async (_req: Request, res: Response) => {
  const { isConnected } = await connectToDatabase();
  if (!isConnected) {
    return res.status(503).json({ error: 'MongoDB connection is unavailable' });
  }
  await seedDatabaseIfEmpty(INITIAL_INDIAN_FLIGHTS, INITIAL_CUSTOMERS);
  res.json({ message: 'Database seeded successfully' });
});

// 3. FLIGHTS API
app.get('/api/flights', async (_req: Request, res: Response) => {
  await connectToDatabase();
  const collection = getFlightsCollection();
  if (!collection) {
    return res.json({ source: 'local', data: INITIAL_INDIAN_FLIGHTS });
  }
  try {
    const flights = await collection.find({}).toArray();
    const cleanFlights = flights.map(({ _id, ...rest }) => rest as Flight);
    res.json({ source: 'mongodb', data: cleanFlights });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/flights', async (req: Request, res: Response) => {
  await connectToDatabase();
  const flightData: Flight = req.body;
  const collection = getFlightsCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    const targetId = flightData.id || flightData.flightId;
    await collection.updateOne(
      { $or: [{ id: targetId }, { flightId: targetId }] },
      { $set: flightData },
      { upsert: true }
    );
    res.status(201).json({ message: 'Flight saved to MongoDB', flight: flightData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/flights/:id', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { id } = req.params;
  const updateFields = req.body;
  const collection = getFlightsCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.updateOne(
      { $or: [{ id }, { flightId: id }] },
      { $set: updateFields }
    );
    res.json({ message: `Flight ${id} updated in MongoDB` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/flights/:id', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { id } = req.params;
  const collection = getFlightsCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.deleteOne({ $or: [{ id }, { flightId: id }] });
    res.json({ message: `Flight ${id} deleted from MongoDB` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. TICKETS (BOOKINGS) API
app.get('/api/tickets', async (_req: Request, res: Response) => {
  await connectToDatabase();
  const collection = getTicketsCollection();
  if (!collection) {
    return res.json({ source: 'local', data: [] });
  }
  try {
    const tickets = await collection.find({}).toArray();
    const cleanTickets = tickets.map(({ _id, ...rest }) => rest as Ticket);
    res.json({ source: 'mongodb', data: cleanTickets });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tickets', async (req: Request, res: Response) => {
  await connectToDatabase();
  const ticketData: Ticket = req.body;
  const collection = getTicketsCollection();
  const flightsColl = getFlightsCollection();
  const paymentsColl = getPaymentsCollection();

  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    // 1. Save or Update Ticket in MongoDB
    await collection.updateOne(
      { ticketId: ticketData.ticketId },
      { $set: ticketData },
      { upsert: true }
    );

    // 2. Save Payment record if provided
    if (paymentsColl && ticketData.paymentId) {
      await paymentsColl.updateOne(
        { paymentId: ticketData.paymentId },
        {
          $set: {
            paymentId: ticketData.paymentId,
            ticketId: ticketData.ticketId,
            amount: ticketData.totalPrice || ticketData.price || 0,
            paymentMethod: ticketData.paymentMethod || 'Credit Card',
            status: 'Success',
            transactionDate: new Date().toISOString(),
          },
        },
        { upsert: true }
      );
    }

    // 3. Decrement Available Seats in Flights collection if flightId matches
    if (flightsColl && ticketData.flightId) {
      await flightsColl.updateOne(
        { $or: [{ id: ticketData.flightId }, { flightId: ticketData.flightId }] },
        { $inc: { availableSeats: -1 } }
      );
    }

    res.status(201).json({ message: 'Ticket booked and saved to MongoDB', ticket: ticketData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tickets/:ticketId', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { ticketId } = req.params;
  const updateFields = req.body;
  const collection = getTicketsCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.updateOne({ ticketId }, { $set: updateFields });
    res.json({ message: `Ticket ${ticketId} updated` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tickets/:ticketId', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { ticketId } = req.params;
  const collection = getTicketsCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.deleteOne({ ticketId });
    res.json({ message: `Ticket ${ticketId} deleted` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. PAYMENTS API
app.get('/api/payments', async (_req: Request, res: Response) => {
  await connectToDatabase();
  const collection = getPaymentsCollection();
  if (!collection) return res.json({ data: [] });
  try {
    const payments = await collection.find({}).toArray();
    res.json({ data: payments });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. CUSTOMERS API
app.get('/api/customers', async (_req: Request, res: Response) => {
  await connectToDatabase();
  const collection = getCustomersCollection();
  if (!collection) {
    return res.json({ source: 'local', data: INITIAL_CUSTOMERS });
  }
  try {
    const customers = await collection.find({}).toArray();
    const cleanCustomers = customers.map(({ _id, ...rest }) => rest as Customer);
    res.json({ source: 'mongodb', data: cleanCustomers });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/customers', async (req: Request, res: Response) => {
  await connectToDatabase();
  const customerData: Customer = req.body;
  const collection = getCustomersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.updateOne(
      { id: customerData.id },
      { $set: customerData },
      { upsert: true }
    );
    res.status(201).json({ message: 'Customer saved to MongoDB', customer: customerData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/customers/:id', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { id } = req.params;
  const updateFields = req.body;
  const collection = getCustomersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.updateOne({ id }, { $set: updateFields });
    res.json({ message: `Customer ${id} updated in MongoDB` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/customers/:id', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { id } = req.params;
  const collection = getCustomersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.deleteOne({ id });
    res.json({ message: `Customer ${id} deleted from MongoDB` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. USERS API
app.get('/api/users', async (_req: Request, res: Response) => {
  await connectToDatabase();
  const collection = getUsersCollection();
  if (!collection) {
    return res.json({ source: 'local', data: [] });
  }
  try {
    const users = await collection.find({}).toArray();
    const cleanUsers = users.map(({ _id, password, ...rest }) => rest as UserAccount);
    res.json({ source: 'mongodb', data: cleanUsers });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users', async (req: Request, res: Response) => {
  await connectToDatabase();
  const userData: UserAccount = req.body;
  const collection = getUsersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    if (userData.password && !userData.password.startsWith('hashed:')) {
      userData.password = hashPassword(userData.password);
    }
    await collection.updateOne(
      { $or: [{ id: userData.id }, { username: userData.username }] },
      { $set: userData },
      { upsert: true }
    );
    res.status(201).json({ message: 'User account saved to MongoDB', user: userData });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/users/:id', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { id } = req.params;
  const updateFields = req.body;
  const collection = getUsersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    if (updateFields.password && !updateFields.password.startsWith('hashed:')) {
      updateFields.password = hashPassword(updateFields.password);
    }
    await collection.updateOne({ $or: [{ id }, { username: id }] }, { $set: updateFields });
    res.json({ message: `User ${id} updated in MongoDB` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/users/:id', async (req: Request, res: Response) => {
  await connectToDatabase();
  const { id } = req.params;
  const collection = getUsersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    await collection.deleteOne({ $or: [{ id }, { username: id }] });
    res.json({ message: `User ${id} deleted from MongoDB` });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/register', async (req: Request, res: Response) => {
  const newUser: UserAccount = req.body;
  const collection = getUsersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    const existing = await collection.findOne({
      $or: [{ username: newUser.username }, { email: newUser.email }],
    });
    if (existing) {
      return res.status(400).json({ error: 'Username or Email is already registered' });
    }
    const hashedPassword = hashPassword(newUser.password || 'user123');
    const userToSave = { ...newUser, password: hashedPassword };
    await collection.insertOne(userToSave);
    const { password, ...userWithoutPassword } = userToSave;
    res.status(201).json({ message: 'User registered in MongoDB', user: userWithoutPassword });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/login', async (req: Request, res: Response) => {
  const { username, password } = req.body;
  const collection = getUsersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }
  try {
    const query = (username || '').trim().toLowerCase();
    const user = await collection.findOne({
      $or: [{ username: query }, { email: query }],
    });
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const hashedInput = hashPassword(password);
    if (user.password !== password && user.password !== hashedInput) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const { _id, password: p, ...userWithoutPassword } = user;
    res.json({ message: 'Login successful', user: userWithoutPassword });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/users/forgot-password', async (req: Request, res: Response) => {
  const { usernameOrEmail, newPassword } = req.body;
  const collection = getUsersCollection();
  if (!collection) {
    return res.status(503).json({ error: 'MongoDB unavailable' });
  }

  const strengthError = validatePasswordStrength(newPassword);
  if (strengthError) {
    return res.status(400).json({ error: strengthError });
  }

  try {
    const query = (usernameOrEmail || '').trim().toLowerCase();
    const user = await collection.findOne({
      $or: [{ username: query }, { email: query }],
    });

    if (!user) {
      return res.status(404).json({ error: `Account matching '${usernameOrEmail}' was not found.` });
    }

    const hashedPassword = hashPassword(newPassword);
    await collection.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword } }
    );

    res.json({ message: 'Password updated and SHA-256 hashed successfully in MongoDB Atlas' });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

const server = app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`  Airline Booking Express Server running on port ${PORT}`);
  console.log(`  MongoDB API endpoints available at http://localhost:${PORT}/api`);
  console.log(`=======================================================`);
});

server.on('error', (err: any) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n⚠️  Port ${PORT} is already in use by another running server instance.`);
    console.error(`   To free port ${PORT}, run: Stop-Process -Id (Get-NetTCPConnection -LocalPort ${PORT}).OwningProcess -Force\n`);
  } else {
    console.error('Server startup error:', err);
  }
});

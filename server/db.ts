import { MongoClient, Db, Collection } from 'mongodb';
import dotenv from 'dotenv';
import dns from 'dns';
import { Flight, Customer, Ticket, UserAccount } from '../src/types';

dotenv.config();

// Configure public DNS servers and IPv4 order to fix Node.js DNS SRV resolution failures on Windows
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
  dns.setDefaultResultOrder('ipv4first');
} catch (e) {
  // Ignore if custom DNS cannot be set
}

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/airline_booking';
const DB_NAME = process.env.MONGODB_DB_NAME || 'airline_booking';

let client: MongoClient | null = null;
let db: Db | null = null;
let memoryServer: any = null;

export async function connectToDatabase(): Promise<{ db: Db | null; isConnected: boolean; error?: string }> {
  if (db && client) {
    try {
      await db.command({ ping: 1 });
      return { db, isConnected: true };
    } catch {
      client = null;
      db = null;
    }
  }

  // 1. Try primary MONGODB_URI
  try {
    console.log(`Connecting to MongoDB at: ${MONGODB_URI}`);
    client = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 10000,
      tlsAllowInvalidCertificates: true,
    });
    await client.connect();
    db = client.db(DB_NAME);
    console.log(`Successfully connected to MongoDB database "${DB_NAME}".`);

    await initCollectionsAndIndexes(db);

    return { db, isConnected: true };
  } catch (err: any) {
    const errorMsg = err?.message || 'Failed to connect to MongoDB server';
    console.warn(`MongoDB Connection Notice: ${errorMsg}.`);
    console.log(`⚡ Launching Embedded In-Memory MongoDB instance...`);

    // 2. Fallback to In-Memory MongoDB Server
    try {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      if (!memoryServer) {
        memoryServer = await MongoMemoryServer.create({
          instance: { dbName: DB_NAME }
        });
      }
      const memUri = memoryServer.getUri();
      console.log(`Connecting to Embedded MongoDB at: ${memUri}`);
      client = new MongoClient(memUri);
      await client.connect();
      db = client.db(DB_NAME);
      console.log(`✅ Successfully connected to Embedded In-Memory MongoDB database "${DB_NAME}".`);

      await initCollectionsAndIndexes(db);

      return { db, isConnected: true };
    } catch (memErr: any) {
      console.error('In-memory MongoDB startup failed:', (memErr as Error).message);
      return { db: null, isConnected: false, error: errorMsg };
    }
  }
}

export function getDatabase(): Db | null {
  return db;
}

export function getFlightsCollection(): Collection<Flight> | null {
  return db ? db.collection<Flight>('flights') : null;
}

export function getTicketsCollection(): Collection<Ticket> | null {
  return db ? db.collection<Ticket>('tickets') : null;
}

export function getCustomersCollection(): Collection<Customer> | null {
  return db ? db.collection<Customer>('customers') : null;
}

export function getUsersCollection(): Collection<UserAccount> | null {
  return db ? db.collection<UserAccount>('users') : null;
}

export function getPaymentsCollection(): Collection<any> | null {
  return db ? db.collection<any>('payments') : null;
}

async function initCollectionsAndIndexes(database: Db) {
  try {
    const flightsColl = database.collection('flights');
    const ticketsColl = database.collection('tickets');
    const customersColl = database.collection('customers');
    const usersColl = database.collection('users');
    const paymentsColl = database.collection('payments');

    await flightsColl.createIndex({ id: 1 }, { unique: true, sparse: true });
    await ticketsColl.createIndex({ ticketId: 1 }, { unique: true });
    await customersColl.createIndex({ id: 1 }, { unique: true });
    await usersColl.createIndex({ username: 1 }, { unique: true, sparse: true });
    await paymentsColl.createIndex({ paymentId: 1 }, { unique: true, sparse: true });
  } catch (e) {
    console.log('Index setup note:', (e as Error).message);
  }
}

export async function seedDatabaseIfEmpty(initialFlights: Flight[], initialCustomers: Customer[]) {
  if (!db) return;
  try {
    const flightsColl = db.collection<Flight>('flights');
    const flightCount = await flightsColl.countDocuments();
    if (flightCount === 0 && initialFlights.length > 0) {
      console.log(`Seeding database with ${initialFlights.length} initial flight records...`);
      await flightsColl.insertMany(initialFlights);
    }

    const customersColl = db.collection<Customer>('customers');
    const customerCount = await customersColl.countDocuments();
    if (customerCount === 0 && initialCustomers.length > 0) {
      console.log(`Seeding database with ${initialCustomers.length} initial customer records...`);
      await customersColl.insertMany(initialCustomers);
    }

    const usersColl = db.collection<UserAccount>('users');
    const userCount = await usersColl.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial admin and customer user accounts...');
      await usersColl.insertMany([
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
    }
  } catch (err) {
    console.error('Database auto-seed error:', err);
  }
}

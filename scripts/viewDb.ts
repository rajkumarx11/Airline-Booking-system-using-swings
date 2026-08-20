import fetch from 'node-fetch';
import { connectToDatabase, getDatabase, seedDatabaseIfEmpty } from '../server/db';
import { INITIAL_INDIAN_FLIGHTS, INITIAL_CUSTOMERS } from '../src/data/indianFlightData';

async function viewDatabaseContents() {
  console.log('\n======================================================');
  console.log('   AIRLINE BOOKING SYSTEM - MONGO_DB INSPECTOR');
  console.log('======================================================\n');

  const API_BASE = 'http://localhost:5000';

  // 1. Try querying live Express API server first
  try {
    const statusRes = await fetch(`${API_BASE}/api/db-status`);
    if (statusRes.ok) {
      const statusData = (await statusRes.json()) as any;
      console.log(`✅ Connected to Live Backend API & Database: "${statusData.databaseName || 'airline_booking'}"`);
      console.log(`📊 Live Record Counts:`, JSON.stringify(statusData.counts || {}), '\n');

      const endpoints = [
        { name: 'flights', url: `${API_BASE}/api/flights` },
        { name: 'tickets', url: `${API_BASE}/api/tickets` },
        { name: 'customers', url: `${API_BASE}/api/customers` },
        { name: 'users', url: `${API_BASE}/api/users` },
      ];

      for (const ep of endpoints) {
        const res = await fetch(ep.url);
        const json = (await res.json()) as any;
        const docs = json.data || [];
        console.log(`======================================================`);
        console.log(`📁 Collection: "${ep.name}" (Total Live Records: ${docs.length})`);
        console.log(`======================================================`);
        if (docs.length === 0) {
          console.log('   [ Empty Collection ]');
        } else {
          docs.forEach((doc: any, idx: number) => {
            const { _id, ...cleanDoc } = doc;
            console.log(` Record #${idx + 1}:`, JSON.stringify(cleanDoc, null, 2));
          });
        }
        console.log('\n');
      }
      process.exit(0);
    }
  } catch (err) {
    console.log('API Server offline. Connecting directly to MongoDB database driver...\n');
  }

  // 2. Direct MongoDB connection fallback
  const { isConnected, error } = await connectToDatabase();
  if (!isConnected) {
    console.error(`❌ Unable to connect to MongoDB: ${error}`);
    process.exit(1);
  }

  const db = getDatabase();
  if (!db) return;

  await seedDatabaseIfEmpty(INITIAL_INDIAN_FLIGHTS, INITIAL_CUSTOMERS);
  console.log(`✅ Connected to Database: "${db.databaseName}"\n`);

  const collections = ['flights', 'tickets', 'customers', 'users'];
  for (const colName of collections) {
    const coll = db.collection(colName);
    const count = await coll.countDocuments();
    const docs = await coll.find({}).toArray();

    console.log(`======================================================`);
    console.log(`📁 Collection: "${colName}" (Total Records: ${count})`);
    console.log(`======================================================`);
    if (docs.length === 0) {
      console.log('   [ Empty Collection ]');
    } else {
      docs.forEach((doc, idx) => {
        const { _id, ...cleanDoc } = doc;
        console.log(` Record #${idx + 1}:`, JSON.stringify(cleanDoc, null, 2));
      });
    }
    console.log('\n');
  }

  process.exit(0);
}

viewDatabaseContents();

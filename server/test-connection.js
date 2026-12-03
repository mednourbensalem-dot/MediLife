require('dotenv').config();
const { MongoClient } = require('mongodb');
(async () => {
  const client = new MongoClient(process.env.MONGODB_URI);
  await client.connect();
  await client.db('admin').command({ ping: 1 });
  console.log('Connected to MongoDB: ping OK');
  await client.close();
})().catch(e => { console.error('Connection failed:', e.message); process.exit(1); });
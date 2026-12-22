import dns from 'node:dns';
import mongoose from 'mongoose';
import env from './config/env.js';
import { createApp } from './app.js';

const MAX_RETRIES = 5;
const RETRY_DELAY = 3000;

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(','));
} else {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
}

async function connectWithRetry(retryCount = 0) {
  try {
    console.log(`Attempting MongoDB connection (attempt ${retryCount + 1}/${MAX_RETRIES})...`);
    
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      retryWrites: true,
      retryReads: true,
    });
    
    console.log('✓ MongoDB connected successfully');
    console.log(`  Database: ${mongoose.connection.name}`);
    console.log(`  Host: ${mongoose.connection.host}`);
    return true;
  } catch (error) {
    console.error(`✗ Connection attempt ${retryCount + 1} failed:`, error.message);
    
    if (retryCount < MAX_RETRIES - 1) {
      console.log(`Retrying in ${RETRY_DELAY / 1000}s...`);
      await new Promise(resolve => setTimeout(resolve, RETRY_DELAY));
      return connectWithRetry(retryCount + 1);
    }
    
    console.error('\n✗ All connection attempts failed!');
    console.error('\nTroubleshooting steps:');
    console.error('1. Check if MongoDB Atlas IP access list includes your current IP');
    console.error('2. Verify MONGO_URI in .env is correct');
    console.error('3. Ensure network connectivity to MongoDB Atlas');
    console.error('4. Try adding DNS_SERVERS=8.8.8.8,1.1.1.1 to environment');
    console.error('5. Check if VPN/proxy is interfering with connection');
    process.exit(1);
  }
}

mongoose.connection.on('disconnected', () => {
  console.warn('⚠ MongoDB connection lost, attempting to reconnect...');
});

mongoose.connection.on('error', (err) => {
  console.error('⚠ MongoDB connection error:', err.message);
});

async function startServer() {
  await connectWithRetry();
  
  const { server } = createApp();
  server.listen(env.PORT, () => {
    console.log(`\n✓ Server running on http://localhost:${env.PORT}`);
  });
}

startServer().catch(err => {
  console.error('Fatal error during startup:', err);
  process.exit(1);
});
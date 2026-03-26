const mongoose = require('mongoose');

let cachedConnection = null;
let isConnecting = false;
let cachedPromise = null;
let lastDbError = null;

const DEFAULT_URI = "mongodb+srv://boutique:boutique@mytest0.wwevcvs.mongodb.net/boutique_db?retryWrites=true&w=majority&appName=mytest0";

const getCandidateUris = () => {
  const fromEnv = (process.env.MONGODB_URI || '').trim();
  const fromFallbackEnv = (process.env.MONGODB_FALLBACK_URI || '').trim();
  const list = [fromEnv, fromFallbackEnv, DEFAULT_URI].filter(Boolean);

  // Keep order but remove duplicates
  return [...new Set(list)];
};

const connectDB = async (isInitial = false) => {
  const currentState = mongoose.connection.readyState;
  
  // Return if already connected (1 = connected)
  if (currentState === 1 && cachedConnection) {
    if (isInitial) console.log('✅ Using existing MongoDB connection');
    return cachedConnection;
  }

  if (cachedPromise) {
    return cachedPromise;
  }
  
  // If already connecting, wait for it
  if (isConnecting) {
    console.log('⏳ Connection already in progress, waiting...');
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (mongoose.connection.readyState === 1) {
          clearInterval(checkInterval);
          resolve(mongoose.connection);
        }
      }, 100);
      setTimeout(() => clearInterval(checkInterval), 45000);
    });
  }
  
  // If connecting (2) or disconnecting (3), wait
  if (currentState === 2 || currentState === 3) {
    console.log(`⏳ Connection state: ${currentState === 2 ? 'connecting' : 'disconnecting'}... waiting...`);
    return new Promise((resolve) => {
      const checkInterval = setInterval(() => {
        if (mongoose.connection.readyState === 1) {
          clearInterval(checkInterval);
          resolve(mongoose.connection);
        }
      }, 100);
      setTimeout(() => clearInterval(checkInterval), 45000);
    });
  }

  isConnecting = true;

  try {
    const candidateUris = getCandidateUris();
    if (!candidateUris.length) {
      lastDbError = 'MONGODB_URI is not defined';
      console.error('❌ MONGODB_URI is not defined in environment variables');
      isConnecting = false;
      return null;
    }

    const isInvalidPlaceholder = (uri) => uri.includes('<db_password>');
    const validCandidates = candidateUris.filter((uri) => !isInvalidPlaceholder(uri));

    if (!validCandidates.length) {
      lastDbError = 'All configured MongoDB URIs contain <db_password> placeholder';
      console.error('❌ MongoDB URI is invalid: replace <db_password> with actual password');
      isConnecting = false;
      return null;
    }

    cachedPromise = (async () => {
      let lastError = null;

      for (let i = 0; i < validCandidates.length; i++) {
        const uri = validCandidates[i];
        try {
          console.log(`🔄 MongoDB connection attempt ${i + 1}/${validCandidates.length}...`);
          const conn = await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 15000,
            socketTimeoutMS: 60000,
            connectTimeoutMS: 15000,
            retryWrites: true,
            w: 'majority',
            maxPoolSize: 10,
            minPoolSize: 1,
            family: 4,
            maxIdleTimeMS: 60000,
            heartbeatFrequencyMS: 10000
          });

          console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
          cachedConnection = conn;
          lastDbError = null;
          return conn;
        } catch (error) {
          lastError = error;
          lastDbError = error.message;
          console.error(`❌ MongoDB Connection Error (attempt ${i + 1}): ${error.message.substring(0, 200)}`);
        }
      }

      cachedPromise = null;
      if (lastError) {
        lastDbError = lastError.message;
      }
      return null;
    })().finally(() => {
      isConnecting = false;
    });

    return await cachedPromise;
  } catch (error) {
    lastDbError = error.message;
    isConnecting = false;
    cachedPromise = null;
    console.error(`❌ MongoDB Fatal Error: ${error.message}`);
    return null;
  }
};

connectDB.getLastError = () => lastDbError;

module.exports = connectDB;

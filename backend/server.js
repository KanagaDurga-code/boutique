try {
    require('dotenv').config();
} catch (e) {
    // dotenv is only needed locally
    console.log('Skipping dotenv loading in production environment');
}
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/db');

// Import routes
const authRoutes = require('./routes/auth');
const orderRoutes = require('./routes/orders');
const cartRoutes = require('./routes/cart');
const fabricRoutes = require('./routes/fabrics');
const designRoutes = require('./routes/designs');
const uploadRoutes = require('./routes/upload');
const paymentRoutes = require('./routes/payment');

// Initialize express app
const app = express();

// Middleware
app.use(cors({
    origin: function (origin, callback) {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        const allowedOrigins = [
            'http://localhost:5173',
            'http://localhost:8080',
            'http://localhost:8081',
            'http://localhost:8082',
            'http://localhost:8083',
            'http://localhost:3000',
            process.env.FRONTEND_URL
        ];

        if (allowedOrigins.indexOf(origin) !== -1 || 
            origin.startsWith('http://localhost:') || 
            origin.endsWith('.vercel.app')) {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Middleware to ensure database is connected before processing requests
let lastConnectionAttempt = 0;
app.use(async (req, res, next) => {
    const dbState = mongoose.connection.readyState;
    
    // If disconnected (0) or not yet connected
    if (dbState !== 1) {
        const now = Date.now();
        
        // Try to reconnect if not attempted in last 3 seconds
        if (now - lastConnectionAttempt > 3000) {
            lastConnectionAttempt = now;
            console.log(`[${new Date().toISOString()}] DB state ${dbState}, attempting connection...`);
            try {
                await connectDB();
            } catch (err) {
                console.error(`Connection failed: ${err.message.substring(0, 80)}`);
                // Continue anyway - don't block requests
            }
        }
    }
    next();
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/fabrics', fabricRoutes);
app.use('/api/designs', designRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/payment', paymentRoutes);

// Health check route with DB status
app.get('/api/health', (req, res) => {
    const dbStatus = mongoose.connection.readyState;
    const dbStatusMap = {
        0: 'disconnected',
        1: 'connected',
        2: 'connecting',
        3: 'disconnecting'
    };
    
    res.json({
        status: dbStatus === 1 ? 'ok' : 'warning',
        message: 'Boutique Stitch Studio API is running!',
        database: {
            status: dbStatusMap[dbStatus],
            connected: dbStatus === 1
        },
        timestamp: new Date().toISOString()
    });
});

// Test connection endpoint - simple and quick
app.get('/api/test-db', async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            console.log('DB not connected, attempting connection...');
            await connectDB();
        }
        
        // Try a simple query to test connection
        const result = await mongoose.connection.db.admin().ping();
        
        res.json({
            success: true,
            message: 'Database connection successful!',
            ping: result,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('DB test error:', error.message);
        res.status(503).json({
            success: false,
            message: 'Database connection failed',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// Comprehensive diagnostic endpoint for debugging
app.get('/api/diagnostic', async (req, res) => {
    try {
        const dbStatus = mongoose.connection.readyState;
        const dbStatusMap = {
            0: 'disconnected',
            1: 'connected',
            2: 'connecting',
            3: 'disconnecting'
        };
        
        // Try to connect if not already
        if (dbStatus === 0) {
            await connectDB();
        }
        
        // Try a simple query
        let dbTest = 'failed';
        try {
            if (mongoose.connection.readyState === 1) {
                await mongoose.connection.db.admin().ping();
                dbTest = 'success';
            }
        } catch (e) {
            dbTest = `ping failed: ${e.message}`;
        }
        
        res.json({
            server: 'running',
            nodeEnv: process.env.NODE_ENV || 'production',
            database: {
                status: dbStatusMap[dbStatus],
                ready: dbStatus === 1,
                mongodbUri: process.env.MONGODB_URI ? 'configured' : 'missing',
                uriHasPlaceholder: !!(process.env.MONGODB_URI && process.env.MONGODB_URI.includes('<db_password>')),
                lastError: connectDB.getLastError ? connectDB.getLastError() : null,
                ping: dbTest
            },
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        res.status(500).json({
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

// Root route
app.get('/', (req, res) => {
    res.json({
        message: 'Welcome to Boutique Stitch Studio API',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            orders: '/api/orders',
            cart: '/api/cart',
            fabrics: '/api/fabrics',
            designs: '/api/designs',
            health: '/api/health'
        }
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? err.message : undefined
    });
});

// Start server
const PORT = process.env.PORT || 5000;
if (require.main === module) {
    const startServer = async () => {
        try {
            // Initial database connection attempt
            console.log('🚀 Starting Boutique Stitch Studio Backend...');
            console.log('📊 Attempting initial MongoDB connection...');
            const conn = await connectDB(true);
            
            let dbConnected = conn ? true : false;
            
            const server = app.listen(PORT, () => {
                console.log(`
╔════════════════════════════════════════════════════════╗
║  🧵 Boutique Stitch Studio Backend Server              ║
╠════════════════════════════════════════════════════════╣
║  ✅ Server running on port ${PORT}                        ║
║  ${dbConnected ? '✅ MongoDB connected' : '⏳ MongoDB connecting...'}                                   ║
║  🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:8081'}         ║
╚════════════════════════════════════════════════════════╝
                `);
            });
            
            // Background retry connection every 10 seconds if not connected
            setInterval(async () => {
                if (mongoose.connection.readyState !== 1) {
                    console.log('📊 Attempting to reconnect to MongoDB...');
                    try {
                        await connectDB();
                    } catch (err) {
                        console.error('Reconnection attempt failed:', err.message.substring(0, 100));
                    }
                }
            }, 10000);
            
            // Handle graceful shutdown
            process.on('SIGTERM', async () => {
                console.log('\\n📴 SIGTERM received, shutting down gracefully...');
                server.close(async () => {
                    await mongoose.disconnect();
                    process.exit(0);
                });
            });
        } catch (error) {
            console.error('Failed to start server:', error);
            process.exit(1);
        }
    };
    
    startServer();
}

module.exports = app;

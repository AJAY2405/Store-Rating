
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { errorHandler } = require('./middleware/error');

if (!process.env.JWT_SECRET || !process.env.DATABASE_URL) {
    console.error('Missing JWT_SECRET or DATABASE_URL in .env');
    process.exit(1);
}

const app = express();

// Middleware
app.use(helmet());
app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173'
}));
app.use(express.json({ limit: '100kb' }));

// Health Check
app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/stores', require('./routes/stores'));
app.use('/api/owner', require('./routes/owner'));

// 404 Handler
app.use((req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Global Error Handler
app.use(errorHandler);

// Start Server
const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
});

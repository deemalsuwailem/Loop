const express = require('express');
const cors    = require('cors');
const path    = require('path');

const app = express();

// Body parser
app.use(express.json());

// CORS — allow React Native / Expo dev clients
app.use(cors({ origin: '*' }));

// Serve static uploaded files locally
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Mount routes
app.use('/api/auth',          require('./routes/auth.routes'));
app.use('/api/events',        require('./routes/events.routes'));
app.use('/api/organizers',    require('./routes/organizers.routes'));
app.use('/api/users',         require('./routes/users.routes'));
app.use('/api/updates',       require('./routes/updates.routes'));
app.use('/api/notifications', require('./routes/notifications.routes'));
app.use('/api/admin',         require('./routes/admin.routes'));
app.use('/api/upload',        require('./routes/upload.routes'));

// Health check
app.get('/', (req, res) => res.json({ message: '🏃 Loop Event Management API is running' }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

module.exports = app;

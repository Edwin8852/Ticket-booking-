const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic route for testing
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'success', message: 'AI Ticket Supporter API is running' });
});

// Mount other module routes here
app.use('/api', require('./routes/index'));

module.exports = app;

const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const pool = require('./config/db');
const { ensureDatabaseSetup } = require('./config/db');
const hotelRoutes = require('./routes/hotelRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded hotel images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check route
app.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT NOW() AS now');
    res.json({
      message: 'Hotel Listing API is running',
      dbTime: rows[0].now,
    });
  } catch (error) {
    res.status(500).json({
      message: 'Database connection failed',
      error: error.message || error.code || 'Unknown error',
    });
  }
});

// Hotel CRUD API routes
app.use('/api/hotels', hotelRoutes);

// Error handler for Multer file upload errors and general errors
app.use((err, req, res, next) => {
  if (err) {
    return res.status(400).json({ message: err.message || 'Something went wrong' });
  }
  return next();
});

async function startServer() {
  try {
    await ensureDatabaseSetup();
    console.log('MySQL connected and hotels table is ready.');
  } catch (error) {
    console.error('MySQL startup check failed:', error.message || error.code || error);
  }

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

startServer();

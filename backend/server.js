const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load env vars first
dotenv.config();

const connectDB = require('./config/db');
const apiRoutes = require('./routes/api');

// Connect to database
if (process.env.MONGO_URI) {
  connectDB();
} else {
  console.log('MongoDB URI not provided. Running without database connection.');
}

const { startCronJob } = require('./services/cron.service');
startCronJob();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');

// Routes
app.use('/api', apiRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

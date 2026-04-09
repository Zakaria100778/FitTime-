const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const workoutRoutes = require('./routes/workout');
const userRoutes = require('./routes/user');
const youtubeRoutes = require('./routes/youtube');

const app = express();

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`, JSON.stringify(req.body));
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/workout', workoutRoutes);
app.use('/api/user', userRoutes);
app.use('/api/youtube', youtubeRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'FitTime API is running' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`FitTime server running on port ${PORT}`);
});

module.exports = app;

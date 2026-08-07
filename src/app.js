const express = require('express');

const connectDatabase = require('./config/database');

const parkingSpotRoutes = require('./routes/parkingSpotRoutes');
const reservationRoutes = require('./routes/reservationRoutes');

const { swaggerUi, swaggerDocument } = require('./swagger');

const app = express();
const PORT = 3000;

app.use(express.json());

app.get('/hello', (req, res) => {
  res.send('hello world');
});

app.use('/parking-spots', parkingSpotRoutes);
app.use('/reservations', reservationRoutes);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const startApplication = async () => {
  await connectDatabase();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Swagger: http://localhost:${PORT}/api-docs`);
  });
};

startApplication();
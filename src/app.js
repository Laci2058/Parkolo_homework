const express = require('express');

const connectDatabase = require('./config/database');

const parkingSpotRoutes = require('./routes/parkingSpotRoutes');
const reservationRoutes = require('./routes/reservationRoutes');

const { swaggerUi, swaggerDocument } = require('./swagger');

const app = express();

app.use(express.json());


app.use('/parking-spots', parkingSpotRoutes);
app.use('/reservations', reservationRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));


module.exports = app;
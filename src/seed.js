const connectDatabase = require('./config/database');
const ParkingSpot = require('./models/ParkingSpot');
const Reservation = require('./models/Reservation');

const parkingSpots = [
  { name: 'A-01', available: true },
  { name: 'A-02', available: true },
  { name: 'A-03', available: true },
  { name: 'A-04', available: true },
  { name: 'A-05', available: true },
  { name: 'B-01', available: true },
  { name: 'B-02', available: true },
  { name: 'B-03', available: true },
  { name: 'B-04', available: true },
  { name: 'B-05', available: true },
];

const seedDatabase = async () => {
  try {
    await connectDatabase();

    await ParkingSpot.deleteMany({});
    console.log('Existing parking spots deleted.');

    await Reservation.deleteMany({});
    console.log('Existing reservations deleted.');

    await ParkingSpot.insertMany(parkingSpots);

    console.log(`Seeded ${parkingSpots.length} parking spots.`);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    const mongoose = require('mongoose');
    await mongoose.connection.close();
  }
};

seedDatabase();
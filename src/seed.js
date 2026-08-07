const connectDatabase = require('./config/database');
const ParkingSpot = require('./models/ParkingSpot');
const Reservation = require('./models/Reservation');

const parkingSpots = [
  { name: 'A-01', is_accessible: true },
  { name: 'A-02', is_accessible: true },
  { name: 'A-03', is_accessible: false },
  { name: 'A-04', is_accessible: false },
  { name: 'A-05', is_accessible: false },
  { name: 'B-01', is_accessible: true },
  { name: 'B-02', is_accessible: true },
  { name: 'B-03', is_accessible: false },
  { name: 'B-04', is_accessible: false },
  { name: 'B-05', is_accessible: false },
];
const reservations = [
  {
    parkingSpot: 'A-01',
    requester: 'user1',
    startTime: new Date('2026-08-10T08:00:00Z'),
    endTime: new Date('2026-08-10T10:00:00Z'),
  },
  {
    parkingSpot: 'A-01',
    requester: 'user2',
    startTime: new Date('2026-08-10T10:00:00Z'),
    endTime: new Date('2026-08-10T11:00:00Z'),
  },
  
  {
    parkingSpot: 'B-02',
    requester: 'user3',
    startTime: new Date('2026-08-10T09:00:00Z'),
    endTime: new Date('2026-08-10T13:00:00Z'),
  },
  {
    parkingSpot: 'B-02',
    requester: 'user4',
    startTime: new Date('2026-08-10T13:00:00Z'),
    endTime: new Date('2026-08-10T15:00:00Z'),
  },
  {
    parkingSpot: 'B-05',
    requester: 'user4',
    startTime: new Date('2026-08-11T13:00:00Z'),
    endTime: new Date('2026-08-11T15:00:00Z'),
  },
  {
    parkingSpot: 'B-02',
    requester: 'user2',
    startTime: new Date('2026-08-13T13:00:00Z'),
    endTime: new Date('2026-08-13T15:00:00Z'),
  },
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

    await Reservation.insertMany(reservations);
    console.log(`Seeded ${reservations.length} reservations.`);


  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    const mongoose = require('mongoose');
    await mongoose.connection.close();
  }
};

seedDatabase();
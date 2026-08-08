const request = require('supertest');

const app = require('../../src/app');
const ParkingSpot = require('../../src/models/ParkingSpot');
const Reservation = require('../../src/models/Reservation');

require('./setup');

describe('Parking Spot API', () => {
  beforeEach(async () => {
    await ParkingSpot.deleteMany({});
    await Reservation.deleteMany({});
    await ParkingSpot.insertMany([
      {
        name: 'A-01',
        type: 'accessible',
      },
      {
        name: 'A-02',
        type: 'family',
      },
      {
        name: 'A-03',
        type: 'ev-only',
      },
      {
        name: 'B-01',
        type: 'standard',
      },
    ]);
  });

  describe('GET /parking-spots', () => {
    it('should return all parking spots', async () => {
      const response = await request(app)
        .get('/parking-spots')
        .expect(200);

      expect(response.body).toHaveLength(4);

      expect(response.body).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            name: 'A-01',
            type: 'accessible',
          }),
          expect.objectContaining({
            name: 'A-02',
            type: 'family',
          }),
          expect.objectContaining({
            name: 'A-03',
            type: 'ev-only',
          }),
          expect.objectContaining({
            name: 'B-01',
            type: 'standard',
          }),
        ])
      );
    });

    it('should filter parking spots by type', async () => {
      const response = await request(app)
        .get('/parking-spots')
        .query({ type: 'accessible' })
        .expect(200);

      expect(response.body).toHaveLength(1);

      expect(response.body[0]).toEqual(
        expect.objectContaining({
          name: 'A-01',
          type: 'accessible',
        })
      );
    });

    it('should return family parking spots when filtering by family', async () => {
      const response = await request(app)
        .get('/parking-spots')
        .query({ type: 'family' })
        .expect(200);

      expect(response.body).toHaveLength(1);

      expect(response.body[0]).toEqual(
        expect.objectContaining({
          name: 'A-02',
          type: 'family',
        })
      );
    });

    it('should return EV-only parking spots when filtering by ev-only', async () => {
      const response = await request(app)
        .get('/parking-spots')
        .query({ type: 'ev-only' })
        .expect(200);

      expect(response.body).toHaveLength(1);

      expect(response.body[0]).toEqual(
        expect.objectContaining({
          name: 'A-03',
          type: 'ev-only',
        })
      );
    });

    it('should return standard parking spots when filtering by standard', async () => {
      const response = await request(app)
        .get('/parking-spots')
        .query({ type: 'standard' })
        .expect(200);

      expect(response.body).toHaveLength(1);

      expect(response.body[0]).toEqual(
        expect.objectContaining({
          name: 'B-01',
          type: 'standard',
        })
      );
    });
  });

  describe('GET /parking-spots/:parkingSpotName', () => {
    it('should return parking spot by name', async () => {
      const response = await request(app)
        .get('/parking-spots/A-01')
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          name: 'A-01',
          type: 'accessible',
        })
      );
    });

    it('should return 404 for unknown parking spot', async () => {
      const response = await request(app)
        .get('/parking-spots/A-99')
        .expect(404);

      expect(response.body).toEqual({
        message: 'Parking spot not found',
      });
    });
  });

  describe('GET /parking-spots/:parkingSpotName/reservations', () => {
    it('should return reservations for parking spot', async () => {
      await Reservation.create({
        parkingSpot: 'A-01',
        requester: 'John Doe',
        startTime: new Date('2026-08-10T10:00:00Z'),
        endTime: new Date('2026-08-10T12:00:00Z'),
      });

      const response = await request(app)
        .get('/parking-spots/A-01/reservations')
        .expect(200);

      expect(response.body).toHaveLength(1);

      expect(response.body[0]).toEqual(
        expect.objectContaining({
          parkingSpot: 'A-01',
          requester: 'John Doe',
        })
      );
    });

    it('should return empty array when no reservations exist', async () => {
      const response = await request(app)
        .get('/parking-spots/A-01/reservations')
        .expect(200);

      expect(response.body).toEqual([]);
    });
  });
});

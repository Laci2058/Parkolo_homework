const request = require('supertest');

const app = require('../../src/app');
const ParkingSpot = require('../../src/models/ParkingSpot');
const Reservation = require('../../src/models/Reservation');

require('./setup');

describe('Reservation API', () => {
  beforeEach(async () => {
    await ParkingSpot.create({
      name: 'A-01',
      is_accessible: true,
    });
  });

  describe('POST /reservations', () => {
    it('should create a reservation', async () => {
      const response = await request(app)
        .post('/reservations')
        .send({
          parkingSpotName: 'A-01',
          startTime: '2026-08-10T10:00:00.000Z',
          endTime: '2026-08-10T12:00:00.000Z',
          requester: 'John Doe',
        })
        .expect(201);

      expect(response.body).toEqual(
        expect.objectContaining({
          parkingSpot: 'A-01',
          requester: 'John Doe',
        })
      );

      const reservation = await Reservation.findOne({
        parkingSpot: 'A-01',
      });

      expect(reservation).not.toBeNull();
    });

    it('should return 400 when required field is missing', async () => {
      const response = await request(app)
        .post('/reservations')
        .send({
          parkingSpotName: 'A-01',
          startTime: '2026-08-10T10:00:00.000Z',
          endTime: '2026-08-10T12:00:00.000Z',
        })
        .expect(400);

      expect(response.body).toEqual({
        message: 'All fields are required',
      });
    });

    it('should return 400 when end time is before start time', async () => {
      const response = await request(app)
        .post('/reservations')
        .send({
          parkingSpotName: 'A-01',
          startTime: '2026-08-10T12:00:00.000Z',
          endTime: '2026-08-10T10:00:00.000Z',
          requester: 'John Doe',
        })
        .expect(400);

      expect(response.body).toEqual({
        message: 'End time must be after start time',
      });
    });

    it('should return 404 when parking spot does not exist', async () => {
      const response = await request(app)
        .post('/reservations')
        .send({
          parkingSpotName: 'A-99',
          startTime: '2026-08-10T10:00:00.000Z',
          endTime: '2026-08-10T12:00:00.000Z',
          requester: 'John Doe',
        })
        .expect(404);

      expect(response.body).toEqual({
        message: 'Parking spot not found',
      });
    });

    it('should return 409 when reservation overlaps', async () => {
      await Reservation.create({
        parkingSpot: 'A-01',
        requester: 'Existing User',
        startTime: new Date('2026-08-10T10:00:00Z'),
        endTime: new Date('2026-08-10T12:00:00Z'),
      });

      const response = await request(app)
        .post('/reservations')
        .send({
          parkingSpotName: 'A-01',
          startTime: '2026-08-10T11:00:00.000Z',
          endTime: '2026-08-10T13:00:00.000Z',
          requester: 'John Doe',
        })
        .expect(409);

      expect(response.body).toEqual({
        message:
          'Parking spot is already reserved for this period',
      });
    });

    it('should allow reservation directly after another reservation', async () => {
      await Reservation.create({
        parkingSpot: 'A-01',
        requester: 'Existing User',
        startTime: new Date('2026-08-10T10:00:00Z'),
        endTime: new Date('2026-08-10T12:00:00Z'),
      });

      const response = await request(app)
        .post('/reservations')
        .send({
          parkingSpotName: 'A-01',
          startTime: '2026-08-10T12:00:00.000Z',
          endTime: '2026-08-10T13:00:00.000Z',
          requester: 'John Doe',
        })
        .expect(201);

      expect(response.body.parkingSpot).toBe('A-01');
    });
  });

  describe('GET /reservations/:id', () => {
    it('should return reservation by ID', async () => {
      const reservation = await Reservation.create({
        parkingSpot: 'A-01',
        requester: 'John Doe',
        startTime: new Date('2026-08-10T10:00:00Z'),
        endTime: new Date('2026-08-10T12:00:00Z'),
      });

      const response = await request(app)
        .get(`/reservations/${reservation._id}`)
        .expect(200);

      expect(response.body).toEqual(
        expect.objectContaining({
          parkingSpot: 'A-01',
          requester: 'John Doe',
        })
      );
    });

    it('should return 404 when reservation does not exist', async () => {
      const response = await request(app)
        .get('/reservations/6895c8a123456789abcdef12')
        .expect(404);

      expect(response.body).toEqual({
        message: 'Reservation not found',
      });
    });

    it('should return 400 for invalid reservation ID', async () => {
      const response = await request(app)
        .get('/reservations/invalid-id')
        .expect(400);

      expect(response.body).toEqual({
        message: 'Invalid reservation ID',
      });
    });
  });

  describe('DELETE /reservations/:id', () => {
    it('should delete reservation by ID', async () => {
      const reservation = await Reservation.create({
        parkingSpot: 'A-01',
        requester: 'John Doe',
        startTime: new Date('2026-08-10T10:00:00Z'),
        endTime: new Date('2026-08-10T12:00:00Z'),
      });

      await request(app)
        .delete(`/reservations/${reservation._id}`)
        .expect(204);

      const deletedReservation =
        await Reservation.findById(reservation._id);

      expect(deletedReservation).toBeNull();
    });

    it('should return 404 when reservation does not exist', async () => {
      const response = await request(app)
        .delete('/reservations/6895c8a123456789abcdef12')
        .expect(404);

      expect(response.body).toEqual({
        message: 'Reservation not found',
      });
    });

    it('should return 400 for invalid reservation ID', async () => {
      const response = await request(app)
        .delete('/reservations/invalid-id')
        .expect(400);

      expect(response.body).toEqual({
        message: 'Invalid reservation ID',
      });
    });
  });
});
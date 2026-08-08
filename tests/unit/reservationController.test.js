const Reservation = require('../../src/models/Reservation');
const ParkingSpot = require('../../src/models/ParkingSpot');

const {
  createReservation,
  getReservationsForParkingSpot,
  getReservation,
  deleteReservation,
} = require('../../src/controllers/reservationController');

jest.mock('../../src/models/Reservation');
jest.mock('../../src/models/ParkingSpot');

describe('Reservation Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      body: {},
      params: {},
    };

    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
      send: jest.fn(),
    };
  });

  describe('createReservation', () => {
    it('should create a reservation successfully', async () => {
      req.body = {
        parkingSpotName: 'A-01',
        startTime: '2026-08-10T10:00:00.000Z',
        endTime: '2026-08-10T12:00:00.000Z',
        requester: 'John Doe',
      };

      const parkingSpot = {
        name: 'A-01',
        type: 'accessible',
      };

      const reservation = {
        _id: 'reservation-id',
        parkingSpot: 'A-01',
        startTime: new Date('2026-08-10T10:00:00.000Z'),
        endTime: new Date('2026-08-10T12:00:00.000Z'),
        requester: 'John Doe',
      };

      ParkingSpot.findOne.mockResolvedValue(parkingSpot);
      Reservation.findOne.mockResolvedValue(null);
      Reservation.create.mockResolvedValue(reservation);

      await createReservation(req, res);

      expect(ParkingSpot.findOne).toHaveBeenCalledWith({
        name: 'A-01',
      });

      expect(Reservation.findOne).toHaveBeenCalled();

      expect(Reservation.create).toHaveBeenCalledWith({
        parkingSpot: 'A-01',
        startTime: new Date('2026-08-10T10:00:00.000Z'),
        endTime: new Date('2026-08-10T12:00:00.000Z'),
        requester: 'John Doe',
      });

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(reservation);
    });

    it('should return 400 when a required field is missing', async () => {
      req.body = {
        parkingSpotName: 'A-01',
        startTime: '2026-08-10T10:00:00.000Z',
        endTime: '2026-08-10T12:00:00.000Z',
      };

      await createReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(res.json).toHaveBeenCalledWith({
        message: 'All fields are required',
      });

      expect(ParkingSpot.findOne).not.toHaveBeenCalled();
    });

    it('should return 400 when end time is before start time', async () => {
      req.body = {
        parkingSpotName: 'A-01',
        startTime: '2026-08-10T12:00:00.000Z',
        endTime: '2026-08-10T10:00:00.000Z',
        requester: 'John Doe',
      };

      await createReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(400);

      expect(res.json).toHaveBeenCalledWith({
        message: 'End time must be after start time',
      });
    });

    it('should return 404 when parking spot does not exist', async () => {
      req.body = {
        parkingSpotName: 'A-99',
        startTime: '2026-08-10T10:00:00.000Z',
        endTime: '2026-08-10T12:00:00.000Z',
        requester: 'John Doe',
      };

      ParkingSpot.findOne.mockResolvedValue(null);

      await createReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(404);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Parking spot not found',
      });

      expect(Reservation.create).not.toHaveBeenCalled();
    });

    it('should return 409 when reservation conflicts', async () => {
      req.body = {
        parkingSpotName: 'A-01',
        startTime: '2026-08-10T10:00:00.000Z',
        endTime: '2026-08-10T12:00:00.000Z',
        requester: 'John Doe',
      };

      ParkingSpot.findOne.mockResolvedValue({
        name: 'A-01',
        type: 'accessible',
      });

      Reservation.findOne.mockResolvedValue({
        parkingSpot: 'A-01',
      });

      await createReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(409);

      expect(res.json).toHaveBeenCalledWith({
        message:
          'Parking spot is already reserved for this period',
      });

      expect(Reservation.create).not.toHaveBeenCalled();
    });

    it('should return 500 when database operation fails', async () => {
      req.body = {
        parkingSpotName: 'A-01',
        startTime: '2026-08-10T10:00:00.000Z',
        endTime: '2026-08-10T12:00:00.000Z',
        requester: 'John Doe',
      };

      ParkingSpot.findOne.mockRejectedValue(
        new Error('Database error')
      );

      await createReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(500);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to create reservation',
      });
    });
  });

  describe('getReservationsForParkingSpot', () => {
    it('should return reservations for a parking spot', async () => {
      req.params.parkingSpotName = 'A-01';

      const reservations = [
        {
          parkingSpot: 'A-01',
          requester: 'John Doe',
        },
      ];

      const sortMock = jest.fn().mockResolvedValue(reservations);

      Reservation.find.mockReturnValue({
        sort: sortMock,
      });

      await getReservationsForParkingSpot(req, res);

      expect(Reservation.find).toHaveBeenCalledWith({
        parkingSpot: 'A-01',
      });

      expect(sortMock).toHaveBeenCalledWith({
        startTime: 1,
      });

      expect(res.json).toHaveBeenCalledWith(reservations);
    });

    it('should return 500 when database query fails', async () => {
      req.params.parkingSpotName = 'A-01';

      Reservation.find.mockImplementation(() => {
        throw new Error('Database error');
      });

      await getReservationsForParkingSpot(req, res);

      expect(res.status).toHaveBeenCalledWith(500);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to retrieve reservations',
      });
    });
  });

  describe('getReservation', () => {
    it('should return reservation by ID', async () => {
      req.params.id = 'reservation-id';

      const reservation = {
        _id: 'reservation-id',
        parkingSpot: 'A-01',
        requester: 'John Doe',
      };

      Reservation.findById.mockResolvedValue(reservation);

      await getReservation(req, res);

      expect(Reservation.findById).toHaveBeenCalledWith(
        'reservation-id'
      );

      expect(res.json).toHaveBeenCalledWith(reservation);
    });

    it('should return 404 when reservation does not exist', async () => {
      req.params.id = 'reservation-id';

      Reservation.findById.mockResolvedValue(null);

      await getReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(404);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Reservation not found',
      });
    });
  });

  describe('deleteReservation', () => {
    it('should delete reservation by ID', async () => {
      req.params.id = 'reservation-id';

      const reservation = {
        _id: 'reservation-id',
        parkingSpot: 'A-01',
      };

      Reservation.findByIdAndDelete.mockResolvedValue(
        reservation
      );

      await deleteReservation(req, res);

      expect(
        Reservation.findByIdAndDelete
      ).toHaveBeenCalledWith('reservation-id');

      expect(res.status).toHaveBeenCalledWith(204);
      expect(res.send).toHaveBeenCalled();
    });

    it('should return 404 when reservation does not exist', async () => {
      req.params.id = 'reservation-id';

      Reservation.findByIdAndDelete.mockResolvedValue(null);

      await deleteReservation(req, res);

      expect(res.status).toHaveBeenCalledWith(404);

      expect(res.json).toHaveBeenCalledWith({
        message: 'Reservation not found',
      });
    });
  });
});

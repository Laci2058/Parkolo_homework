const ParkingSpot = require('../../src/models/ParkingSpot');
const {
  getParkingSpots,
  getParkingSpot,
} = require('../../src/controllers/parkingSpotController');

jest.mock('../../src/models/ParkingSpot');

describe('ParkingSpot Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      params: {},
    };

    res = {
      json: jest.fn(),
      status: jest.fn().mockReturnThis(),
    };
  });

  describe('getParkingSpots', () => {
    it('should return all parking spots', async () => {
      const parkingSpots = [
        {
          name: 'A-01',
          is_accessible: true,
        },
        {
          name: 'A-02',
          is_accessible: false,
        },
      ];

      ParkingSpot.find.mockResolvedValue(parkingSpots);

      await getParkingSpots(req, res);

      expect(ParkingSpot.find).toHaveBeenCalledTimes(1);
      expect(res.json).toHaveBeenCalledWith(parkingSpots);
    });

    it('should return 500 when database query fails', async () => {
      ParkingSpot.find.mockRejectedValue(
        new Error('Database error')
      );

      await getParkingSpots(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Failed to retrieve parking spots',
      });
    });
  });

  describe('getParkingSpot', () => {
    it('should return a parking spot by name', async () => {
      const parkingSpot = {
        name: 'A-01',
        is_accessible: true,
      };

      req.params.parkingSpotName = 'A-01';

      ParkingSpot.findOne.mockResolvedValue(parkingSpot);

      await getParkingSpot(req, res);

      expect(ParkingSpot.findOne).toHaveBeenCalledWith({
        name: 'A-01',
      });

      expect(res.json).toHaveBeenCalledWith(parkingSpot);
    });

    it('should return 404 when parking spot does not exist', async () => {
      req.params.parkingSpotName = 'A-99';

      ParkingSpot.findOne.mockResolvedValue(null);

      await getParkingSpot(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Parking spot not found',
      });
    });

    it('should return 400 when database query fails', async () => {
      req.params.parkingSpotName = 'A-01';

      ParkingSpot.findOne.mockRejectedValue(
        new Error('Database error')
      );

      await getParkingSpot(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Invalid parking spot ID',
      });
    });
  });
});
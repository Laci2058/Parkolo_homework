const ParkingSpot = require('../models/ParkingSpot');

const getParkingSpots = async (req, res) => {
  try {
    const { type } = req.query;

    const filter = {};

    if (type) {
      const allowedTypes = [
        'family',
        'ev-only',
        'accessible',
        'standard',
      ];

      if (!allowedTypes.includes(type)) {
        return res.status(400).json({
          message:
            'Invalid parking spot type. Allowed values: family, ev-only, accessible, standard',
        });
      }

      filter.type = type;
    }

    const parkingSpots = await ParkingSpot.find(filter);

    res.json(parkingSpots);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: 'Failed to retrieve parking spots',
    });
  }
};

const getParkingSpot = async (req, res) => {
  try {
    const parkingSpot = await ParkingSpot.findOne({
      name: req.params.parkingSpotName,
    });

    if (!parkingSpot) {
      return res.status(404).json({
        message: 'Parking spot not found',
      });
    }

    res.json(parkingSpot);
  } catch (error) {
    res.status(400).json({
      message: 'Invalid parking spot name',
    });
  }
};

module.exports = {
  getParkingSpots,
  getParkingSpot,
};

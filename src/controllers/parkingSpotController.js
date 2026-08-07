const ParkingSpot = require('../models/ParkingSpot');

const getParkingSpots = async (req, res) => {
  try {
    const parkingSpots = await ParkingSpot.find();

    res.json(parkingSpots);
  } catch (error) {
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
      message: 'Invalid parking spot ID',
    });
  }
};

module.exports = {
  getParkingSpots,
  getParkingSpot,
};
const express = require('express');

const {
  getParkingSpots,
  getParkingSpot,
} = require('../controllers/parkingSpotController');

const {
  getReservationsForParkingSpot,
} = require('../controllers/reservationController');

const router = express.Router();

router.get('/', getParkingSpots);
router.get('/:parkingSpotName', getParkingSpot);
router.get('/:parkingSpotName/reservations', getReservationsForParkingSpot);

module.exports = router;
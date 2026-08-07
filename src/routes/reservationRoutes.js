const express = require('express');

const {
  createReservation,
  getReservationsForParkingSpot,
  getReservation,
  deleteReservation,
} = require('../controllers/reservationController');

const router = express.Router();

router.post('/', createReservation);
router.get('/:parkingSpotName/:requester', getReservation);
router.delete('/:parkingSpotName/:requester', deleteReservation);

module.exports = router;
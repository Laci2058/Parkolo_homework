const express = require('express');

const {
  createReservation,
  getReservationsForParkingSpot,
  getReservation,
  deleteReservation,
} = require('../controllers/reservationController');

const router = express.Router();

router.post('/', createReservation);
router.get('/:id', getReservation);
router.delete('/:id', deleteReservation);

module.exports = router;
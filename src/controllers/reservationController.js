const Reservation = require('../models/Reservation');
const ParkingSpot = require('../models/ParkingSpot');

const createReservation = async (req, res) => {
  try {
    const {
      parkingSpotName,
      startTime,
      endTime,
      requester,
    } = req.body;

    if (!parkingSpotName || !startTime || !endTime || !requester) {
      return res.status(400).json({
        message: 'All fields are required',
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start >= end) {
      return res.status(400).json({
        message: 'End time must be after start time',
      });
    }

    const parkingSpot = await ParkingSpot.findOne({
      name: parkingSpotName,
    });

    if (!parkingSpot) {
      return res.status(404).json({
        message: 'Parking spot not found',
      });
    }

    const conflictingReservation = await Reservation.findOne({
      parkingSpot: parkingSpotName,
      startTime: { $lt: end },
      endTime: { $gt: start },
    });

    if (conflictingReservation) {
      return res.status(409).json({
        message: 'Parking spot is already reserved for this period',
      });
    }

    const reservation = await Reservation.create({
      parkingSpot: parkingSpotName,
      startTime: start,
      endTime: end,
      requester,
    });

    res.status(201).json(reservation);

  } catch (error) {
    console.error(error.message);
    res.status(500).json({
      message: 'Failed to create reservation',
    });
  }
};


const getReservationsForParkingSpot = async (req, res) => {
  try {
    const reservations = await Reservation.find({
      parkingSpot: req.params.parkingSpotName,
    }).sort({
      startTime: 1,
    });

    res.json(reservations);

  } catch (error) {
    res.status(500).json({
      message: 'Failed to retrieve reservations',
    });
  }
};


const getReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findOne({
      parkingSpot: req.params.parkingSpotName,
      requester: req.params.requester,
    });

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found',
      });
    }

    res.json(reservation);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: 'Failed to retrieve reservation',
    });
  }
};


const deleteReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findOneAndDelete({
      parkingSpot: req.params.parkingSpotName,
      requester: req.params.requester,
    });

    if (!reservation) {
      return res.status(404).json({
        message: 'Reservation not found',
      });
    }

    res.status(204).send();

  } catch (error) {
    res.status(500).json({
      message: 'Failed to delete reservation',
    });
  }
};


module.exports = {
  createReservation,
  getReservationsForParkingSpot,
  getReservation,
  deleteReservation,
};
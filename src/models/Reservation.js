const mongoose = require('mongoose');

const reservationSchema = new mongoose.Schema(
  {
    parkingSpot: {
      type: String,
      required: true,
    },

    startTime: {
      type: Date,
      required: true,
    },

    endTime: {
      type: Date,
      required: true,
    },

    requester: {
      type: String,
      required: true,
    },
  },
  {
    versionKey: false,
    timestamps: false
  }
);

module.exports = mongoose.model('Reservation', reservationSchema);
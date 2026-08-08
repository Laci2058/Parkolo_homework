const mongoose = require('mongoose');

const parkingSpotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ['family', 'ev-only', 'accessible', 'standard'],
      required: true,
    },
  },
  {
    versionKey: false,
    timestamps: false
  }
);

module.exports = mongoose.model('ParkingSpot', parkingSpotSchema);
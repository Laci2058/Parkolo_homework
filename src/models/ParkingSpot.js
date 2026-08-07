const mongoose = require('mongoose');

const parkingSpotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    available: {
      type: Boolean,
      default: true,
    },
  },
  {
    versionKey: false,
    timestamps: false
  }
);

module.exports = mongoose.model('ParkingSpot', parkingSpotSchema);
const mongoose = require('mongoose');

const parkingSpotSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    is_accessible: {
      type: Boolean,
      default: false,
    },
  },
  {
    versionKey: false,
    timestamps: false
  }
);

module.exports = mongoose.model('ParkingSpot', parkingSpotSchema);
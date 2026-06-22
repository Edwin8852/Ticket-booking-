const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  transportType: {
    type: DataTypes.ENUM('Train', 'Bus', 'Flight'),
    allowNull: false
  },
  transportId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  transportDetails: {
    type: DataTypes.JSONB,
    allowNull: false,
    comment: 'Stores the specific train/bus/flight info, source, destination, date'
  },
  passengerDetails: {
    type: DataTypes.JSONB,
    allowNull: false,
    comment: 'Array of passenger objects'
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('Pending', 'Confirmed', 'Failed'),
    defaultValue: 'Pending'
  },
  bookingStatus: {
    type: DataTypes.ENUM('Pending', 'Reserved', 'Confirmed', 'Cancelled'),
    defaultValue: 'Reserved'
  },
  pnr: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  },
  reservedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'bookings',
  timestamps: true,
});

module.exports = Booking;

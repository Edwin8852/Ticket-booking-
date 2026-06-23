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
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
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
  seatNumbers: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  coachNumbers: {
    type: DataTypes.ARRAY(DataTypes.STRING),
    defaultValue: []
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  paymentStatus: {
    type: DataTypes.ENUM('Pending', 'Confirmed', 'Paid', 'Failed', 'Refunded'),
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
  },
  cancelledAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  cancellationNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    unique: true
  }
}, {
  tableName: 'bookings',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['pnr'] }
  ]
});

module.exports = Booking;

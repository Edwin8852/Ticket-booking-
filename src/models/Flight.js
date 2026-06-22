const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Flight = sequelize.define('Flight', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  airlineName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  flightNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  source: {
    type: DataTypes.STRING,
    allowNull: false
  },
  destination: {
    type: DataTypes.STRING,
    allowNull: false
  },
  departureTime: {
    type: DataTypes.DATE,
    allowNull: false
  },
  arrivalTime: {
    type: DataTypes.DATE,
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  duration: {
    type: DataTypes.INTEGER, // in minutes
    allowNull: false
  },
  availableSeats: {
    type: DataTypes.INTEGER,
    defaultValue: 150
  }
}, {
  tableName: 'flights',
  timestamps: true,
});

module.exports = Flight;

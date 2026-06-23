const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Bus = sequelize.define('Bus', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  operatorName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  busType: {
    type: DataTypes.STRING, // e.g., 'Volvo AC Sleeper', 'Non-AC Seater'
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
    defaultValue: 40,
    allowNull: false
  }
}, {
  tableName: 'buses',
  timestamps: true,
});

module.exports = Bus;

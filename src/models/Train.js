const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Train = sequelize.define('Train', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  trainNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  trainName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  trainType: {
    type: DataTypes.STRING,
    defaultValue: 'Express'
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
    defaultValue: 100
  }
}, {
  tableName: 'trains',
  timestamps: true,
});

module.exports = Train;

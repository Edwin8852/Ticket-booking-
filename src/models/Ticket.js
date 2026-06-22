const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Ticket = sequelize.define('Ticket', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  bookingId: {
    type: DataTypes.UUID,
    allowNull: false
  },
  ticketNumber: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  pdfUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  qrCodeUrl: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'tickets',
  timestamps: true,
});

module.exports = Ticket;

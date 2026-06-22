const { sequelize } = require('../config/db');
const User = require('./User');
const Booking = require('./Booking');
const Train = require('./Train');
const Bus = require('./Bus');
const Flight = require('./Flight');
const Payment = require('./Payment');
const Ticket = require('./Ticket');

// Initialize models and define relationships
User.hasMany(Booking, { foreignKey: 'userId', as: 'bookings' });
Booking.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Booking.hasMany(Payment, { foreignKey: 'bookingId', as: 'payments' });
Payment.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

Booking.hasOne(Ticket, { foreignKey: 'bookingId', as: 'ticket' });
Ticket.belongsTo(Booking, { foreignKey: 'bookingId', as: 'booking' });

const models = {
  User,
  Booking,
  Train,
  Bus,
  Flight,
  Payment,
  Ticket,
};

// Sync database function (use carefully in production)
const syncDatabase = async () => {
  try {
    await sequelize.sync({ alter: true }); // alter updates schema without dropping tables
    console.log('Database synced successfully.');
  } catch (error) {
    console.error('Error syncing database:', error);
  }
};

module.exports = {
  sequelize,
  syncDatabase,
  ...models
};

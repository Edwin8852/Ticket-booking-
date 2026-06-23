const { Booking, Train, Bus, Flight, sequelize } = require('../../models');

class BookingService {
  
  _getModel(transportType) {
    const type = transportType.toLowerCase();
    if (type === 'train') return Train;
    if (type === 'bus') return Bus;
    if (type === 'flight') return Flight;
    throw new Error('Invalid transportType');
  }

  async createBooking(userId, bookingData) {
    const { transportType, transportId, passengerDetails } = bookingData;
    const requiredSeats = passengerDetails.length;
    
    const TransportModel = this._getModel(transportType);

    // Using a managed transaction
    const result = await sequelize.transaction(async (t) => {
      
      // 1. Fetch transport and lock the row
      const transport = await TransportModel.findOne({
        where: { id: transportId },
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (!transport) {
        throw new Error('Invalid Transport ID');
      }

      // 2. Check seat availability
      if (transport.availableSeats < requiredSeats) {
        throw new Error('No Seats Available or not enough seats for all passengers');
      }

      // 3. Decrease availableSeats
      transport.availableSeats -= requiredSeats;
      await transport.save({ transaction: t });

      // 4. Calculate total amount (Price * Passengers)
      const totalAmount = transport.price * requiredSeats;

      // 5. Create the Booking record
      const booking = await Booking.create({
        userId,
        transportType,
        transportId,
        transportDetails: {
          source: transport.source,
          destination: transport.destination,
          departureTime: transport.departureTime,
          arrivalTime: transport.arrivalTime,
        },
        passengerDetails,
        totalAmount,
        bookingStatus: 'Pending',
        paymentStatus: 'Pending'
      }, { transaction: t });

      return { booking, remainingSeats: transport.availableSeats };
    });

    return result;
  }

  async getBookingHistory(userId, filters = {}) {
    const { transportType, bookingStatus, startDate, endDate } = filters;
    const { Op } = require('sequelize');

    const whereClause = { userId };

    if (transportType) {
      whereClause.transportType = { [Op.iLike]: transportType };
    }
    
    if (bookingStatus) {
      whereClause.bookingStatus = bookingStatus;
    }

    if (startDate || endDate) {
      whereClause.createdAt = {};
      if (startDate) {
        whereClause.createdAt[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        whereClause.createdAt[Op.lte] = new Date(endDate);
      }
    }

    const bookings = await Booking.findAll({
      where: whereClause,
      order: [['createdAt', 'DESC']]
    });
    return bookings;
  }

  async getBookingById(bookingId, userId) {
    const booking = await Booking.findOne({
      where: { id: bookingId, userId }
    });

    if (!booking) {
      throw new Error('Booking not found or unauthorized');
    }

    return booking;
  }

  async checkBookingByPnr(pnr) {
    const booking = await Booking.findOne({
      where: { pnr }
    });

    if (!booking) {
      throw new Error('Booking not found');
    }

    return booking;
  }

  async cancelBooking(bookingId, userId) {
    const { User } = require('../../models');
    const emailService = require('../Notification/email.service');
    
    const result = await sequelize.transaction(async (t) => {
      // 1 & 2. Validate booking exists & belongs to user
      const booking = await Booking.findOne({
        where: { id: bookingId, userId },
        include: [{ model: User, as: 'user' }],
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (!booking) {
        throw new Error('Booking not found or unauthorized');
      }

      // 3. Only Confirmed bookings can be cancelled
      if (booking.bookingStatus !== 'Confirmed') {
        throw new Error('Only Confirmed bookings can be cancelled');
      }

      // 4 & 6. Release reserved seats back to transport
      const TransportModel = this._getModel(booking.transportType);
      const transport = await TransportModel.findOne({
        where: { id: booking.transportId },
        transaction: t,
        lock: t.LOCK.UPDATE
      });

      if (transport) {
        const requiredSeats = booking.passengerDetails.length;
        transport.availableSeats += requiredSeats;
        await transport.save({ transaction: t });
      }

      // 7. Generate cancellation reference
      const cancellationNumber = `CAN${Math.floor(Math.random() * 900000) + 100000}`;

      // 4 & 5. Update statuses
      booking.bookingStatus = 'Cancelled';
      booking.paymentStatus = 'Refunded';
      booking.cancelledAt = new Date();
      booking.cancellationNumber = cancellationNumber;
      await booking.save({ transaction: t });

      // 8. Send cancellation email automatically (async, outside transaction error bounds but we await it)
      try {
        await emailService.sendCancellationEmail(booking.user.email, booking, cancellationNumber);
      } catch (err) {
        console.error('Failed to send cancellation email:', err);
      }

      return {
        message: "Booking Cancelled Successfully",
        cancellationNumber
      };
    });

    return result;
  }
}

module.exports = new BookingService();

const { Booking, Train, Bus, Flight, sequelize } = require('../../models');

class BookingService {
  
  _getModel(transportType) {
    if (transportType === 'Train') return Train;
    if (transportType === 'Bus') return Bus;
    if (transportType === 'Flight') return Flight;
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

      // 5. Generate PNR
      const pnr = `PNR${Math.floor(Math.random() * 900000) + 100000}`;

      // 6. Create the Booking record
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
        bookingStatus: 'Reserved',
        paymentStatus: 'Pending',
        pnr
      }, { transaction: t });

      return { booking, remainingSeats: transport.availableSeats };
    });

    return result;
  }

  async getBookingHistory(userId) {
    const bookings = await Booking.findAll({
      where: { userId },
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
}

module.exports = new BookingService();

const { Payment, Booking, User } = require('../../models');
const ticketService = require('../Ticket/ticket.service');
const emailService = require('../Notification/email.service');
const { v4: uuidv4 } = require('uuid');

class PaymentService {
  async processDummyPayment(bookingId, userId) {
    // 1. Validate Booking
    const booking = await Booking.findOne({ where: { id: bookingId, userId } });
    if (!booking) throw new Error('Booking not found');
    if (booking.paymentStatus === 'Confirmed') throw new Error('Booking is already paid');

    const user = await User.findByPk(userId);

    const { sequelize } = require('../../config/db');

    const result = await sequelize.transaction(async (t) => {
      // 2. Simulate Payment Success
      const year = new Date().getFullYear();
      const mockTransactionId = `TXN${year}${Math.floor(Math.random() * 9000) + 1000}`;
      
      const payment = await Payment.create({
        bookingId: booking.id,
        amount: booking.totalAmount,
        transactionId: mockTransactionId,
        paymentMethod: 'DummyWallet',
        paymentStatus: 'Paid'
      }, { transaction: t });

      // 3. Generate PNR & Allocate Seats
      const pnr = `PNR${year}${Math.floor(Math.random() * 9000) + 1000}`;
      
      const requiredSeats = booking.passengerDetails.length;
      const transportType = booking.transportType;
      
      const seatNumbers = [];
      const coachNumbers = [];
      
      const trainCoaches = ['S1', 'S2', 'S3', 'A1', 'A2', 'B1'];
      const flightLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

      for (let i = 0; i < requiredSeats; i++) {
        if (transportType.toLowerCase() === 'train') {
          coachNumbers.push(trainCoaches[Math.floor(Math.random() * trainCoaches.length)]);
          seatNumbers.push((Math.floor(Math.random() * 72) + 1).toString());
        } else if (transportType.toLowerCase() === 'bus') {
          seatNumbers.push(`B${Math.floor(Math.random() * 40) + 1}`);
        } else if (transportType.toLowerCase() === 'flight') {
          seatNumbers.push(`${Math.floor(Math.random() * 30) + 1}${flightLetters[Math.floor(Math.random() * flightLetters.length)]}`);
        }
      }

      const updatedPassengerDetails = [...booking.passengerDetails];
      updatedPassengerDetails.forEach((p, idx) => {
        p.seatNumber = seatNumbers[idx];
        if (transportType.toLowerCase() === 'train') {
          p.coachNumber = coachNumbers[idx];
        }
      });

      // 4. Update Booking Status
      booking.pnr = pnr;
      booking.seatNumbers = seatNumbers;
      booking.coachNumbers = coachNumbers;
      booking.passengerDetails = updatedPassengerDetails;
      booking.paymentStatus = 'Paid';
      booking.bookingStatus = 'Confirmed';
      booking.changed('passengerDetails', true);
      await booking.save({ transaction: t });

      // 4. Generate Ticket (PDF & QR)
      const ticket = await ticketService.generateTicket(booking.id, userId, t);

      // 5. Send Email Notification
      await emailService.sendBookingConfirmation(user.email, booking, ticket.pdfUrl, ticket.ticketNumber);

      return { booking, payment, ticket };
    });

    return result;
  }
}

module.exports = new PaymentService();

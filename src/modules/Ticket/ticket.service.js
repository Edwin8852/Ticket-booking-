const QRCode = require('qrcode');
const path = require('path');
const { Ticket, Booking } = require('../../models');
const pdfHelper = require('../../shared/helpers/pdfHelper');

class TicketService {
  async generateTicket(bookingId, userId, t) {
    const booking = await Booking.findOne({ where: { id: bookingId, userId }, transaction: t });
    if (!booking) throw new Error('Booking not found');
    if (booking.bookingStatus !== 'Confirmed') throw new Error('Cannot generate ticket for unconfirmed booking');

    // Check if ticket already exists
    let ticket = await Ticket.findOne({ where: { bookingId }, transaction: t });
    if (ticket) return ticket;

    const year = new Date().getFullYear();
    const ticketNumber = `TKT${year}${Math.floor(Math.random() * 9000) + 1000}`;
    const pdfFileName = `${ticketNumber}.pdf`;
    const qrFileName = `${ticketNumber}.png`;
    
    const pdfPath = path.join(__dirname, '../../../uploads/tickets', pdfFileName);
    const qrPath = path.join(__dirname, '../../../uploads/tickets', qrFileName);

    // Generate QR Code
    const qrData = JSON.stringify({
      pnr: booking.pnr,
      ticketNumber: ticketNumber,
      bookingId: booking.id
    });
    await QRCode.toFile(qrPath, qrData);

    // Generate PDF
    await pdfHelper.generateTicket(booking, ticketNumber, qrPath, pdfPath);

    // Save ticket to DB
    ticket = await Ticket.create({
      bookingId: booking.id,
      ticketNumber,
      pdfUrl: `/uploads/tickets/${pdfFileName}`,
      qrCodeUrl: `/uploads/tickets/${qrFileName}`
    }, { transaction: t });

    return ticket;
  }

  async getTicket(ticketNumber, userId) {
    const ticket = await Ticket.findOne({
      where: { ticketNumber },
      include: [{ model: Booking, as: 'booking', where: { userId } }]
    });
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }

  async resendEmail(ticketNumber, userId) {
    const { User } = require('../../models');
    const emailService = require('../Notification/email.service');
    
    const ticket = await Ticket.findOne({
      where: { ticketNumber },
      include: [{ 
        model: Booking, 
        as: 'booking', 
        where: { userId },
        include: [{ model: User, as: 'user' }]
      }]
    });

    if (!ticket) throw new Error('Ticket not found or unauthorized');

    await emailService.sendBookingConfirmation(ticket.booking.user.email, ticket.booking, ticket.pdfUrl, ticket.ticketNumber);

    return true;
  }
}

module.exports = new TicketService();

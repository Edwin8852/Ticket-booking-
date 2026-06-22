const QRCode = require('qrcode');
const path = require('path');
const { Ticket, Booking } = require('../../models');
const pdfHelper = require('../../shared/helpers/pdfHelper');

class TicketService {
  async generateTicket(bookingId, userId) {
    const booking = await Booking.findOne({ where: { id: bookingId, userId } });
    if (!booking) throw new Error('Booking not found');
    if (booking.bookingStatus !== 'Confirmed') throw new Error('Cannot generate ticket for unconfirmed booking');

    // Check if ticket already exists
    let ticket = await Ticket.findOne({ where: { bookingId } });
    if (ticket) return ticket;

    const ticketNumber = `TKT-${Math.floor(Math.random() * 9000000) + 1000000}`;
    const pdfFileName = `${ticketNumber}.pdf`;
    const qrFileName = `${ticketNumber}.png`;
    
    const pdfPath = path.join(__dirname, '../../../uploads/tickets', pdfFileName);
    const qrPath = path.join(__dirname, '../../../uploads/tickets', qrFileName);

    // Generate QR Code
    await QRCode.toFile(qrPath, `PNR: ${booking.pnr}, Ticket: ${ticketNumber}`);

    // Generate PDF
    await pdfHelper.generateTicket(booking, pdfPath);

    // Save ticket to DB
    ticket = await Ticket.create({
      bookingId: booking.id,
      ticketNumber,
      pdfUrl: `/uploads/tickets/${pdfFileName}`,
      qrCodeUrl: `/uploads/tickets/${qrFileName}`
    });

    return ticket;
  }

  async getTicket(ticketId, userId) {
    const ticket = await Ticket.findByPk(ticketId, {
      include: [{ model: Booking, as: 'booking', where: { userId } }]
    });
    if (!ticket) throw new Error('Ticket not found');
    return ticket;
  }
}

module.exports = new TicketService();

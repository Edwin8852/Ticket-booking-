const paymentService = require('./payment.service');

class PaymentController {
  async simulatePayment(req, res) {
    try {
      const userId = req.user.id;
      const { bookingId } = req.body;
      
      if (!bookingId) {
        return res.status(400).json({ status: 'error', message: 'bookingId is required' });
      }

      const { booking, payment, ticket } = await paymentService.processDummyPayment(bookingId, userId);
      
      res.status(200).json({
        status: 'success',
        bookingStatus: booking.bookingStatus,
        pnr: booking.pnr,
        ticketNumber: ticket.ticketNumber,
        pdfUrl: ticket.pdfUrl
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new PaymentController();

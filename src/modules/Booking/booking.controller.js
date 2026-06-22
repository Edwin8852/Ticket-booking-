const bookingService = require('./booking.service');

class BookingController {
  async createBooking(req, res) {
    try {
      const userId = req.user.id;
      
      const { booking, remainingSeats } = await bookingService.createBooking(userId, req.body);
      
      res.status(201).json({
        status: 'success',
        message: 'Booking Reserved Successfully',
        bookingId: booking.id,
        transportType: req.body.transportType,
        pnr: booking.pnr,
        remainingSeats
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async getHistory(req, res) {
    try {
      const userId = req.user.id;
      const bookings = await bookingService.getBookingHistory(userId);
      res.status(200).json({ status: 'success', data: bookings });
    } catch (error) {
      res.status(500).json({ status: 'error', message: error.message });
    }
  }

  async getBooking(req, res) {
    try {
      const userId = req.user.id;
      const { id } = req.params;
      const booking = await bookingService.getBookingById(id, userId);
      res.status(200).json({ status: 'success', data: booking });
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }

  async checkPnr(req, res) {
    try {
      const { pnr } = req.params;
      const booking = await bookingService.checkBookingByPnr(pnr);
      res.status(200).json({ status: 'success', data: booking });
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new BookingController();

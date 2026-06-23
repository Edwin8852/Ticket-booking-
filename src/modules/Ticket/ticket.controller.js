const ticketService = require('./ticket.service');
const path = require('path');

class TicketController {
  async generateTicket(req, res) {
    try {
      const userId = req.user.id;
      const { bookingId } = req.params;
      
      const ticket = await ticketService.generateTicket(bookingId, userId);
      
      res.status(201).json({
        status: 'success',
        message: 'Ticket generated successfully',
        data: ticket
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }

  async viewTicket(req, res) {
    try {
      const userId = req.user.id;
      const { ticketNumber } = req.params;
      
      const ticket = await ticketService.getTicket(ticketNumber, userId);
      res.status(200).json({ status: 'success', data: ticket });
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }

  async downloadTicket(req, res) {
    try {
      const userId = req.user.id;
      const { ticketNumber } = req.params;
      
      const ticket = await ticketService.getTicket(ticketNumber, userId);
      const filePath = path.join(__dirname, '../../../', ticket.pdfUrl.replace(/^\//, ''));
      
      res.download(filePath);
    } catch (error) {
      res.status(404).json({ status: 'error', message: error.message });
    }
  }

  async resendEmail(req, res) {
    try {
      const userId = req.user.id;
      const { ticketNumber } = req.body;

      if (!ticketNumber) {
        return res.status(400).json({ status: 'error', message: 'ticketNumber is required' });
      }

      await ticketService.resendEmail(ticketNumber, userId);

      res.status(200).json({
        status: 'success',
        message: 'Ticket emailed successfully'
      });
    } catch (error) {
      res.status(400).json({ status: 'error', message: error.message });
    }
  }
}

module.exports = new TicketController();

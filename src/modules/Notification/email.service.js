const transporter = require('../../config/mail');
const path = require('path');

class EmailService {
  async sendBookingConfirmation(userEmail, booking, ticketUrl, ticketNumber) {
    const mailOptions = {
      from: '"AI Ticket Supporter" <no-reply@aitickets.com>',
      to: userEmail,
      subject: 'Booking Confirmed - AI Ticket Supporter',
      text: `Dear Customer,\n\nYour booking has been confirmed successfully.\n\nPNR Number: ${booking.pnr}\nTicket Number: ${ticketNumber || 'N/A'}\n\nPlease find the ticket attached.\n\nRegards,\nAI Ticket Supporter Team`,
      html: `
        <p>Dear Customer,</p>
        <p>Your booking has been confirmed successfully.</p>
        <p>PNR Number: ${booking.pnr}<br>
        Ticket Number: ${ticketNumber || 'N/A'}</p>
        <p>Please find the ticket attached.</p>
        <p>Regards,<br>AI Ticket Supporter Team</p>
      `,
      attachments: ticketUrl ? [
        {
          filename: 'Ticket.pdf',
          path: path.join(__dirname, '../../../', ticketUrl.replace(/^\//, ''))
        }
      ] : []
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent: ' + info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }
  async sendCancellationEmail(userEmail, booking, cancellationNumber) {
    const mailOptions = {
      from: '"AI Ticket Supporter" <no-reply@aitickets.com>',
      to: userEmail,
      subject: 'Booking Cancelled - AI Ticket Supporter',
      html: `
        <h1>Your Booking has been Cancelled</h1>
        <p>Dear Customer,</p>
        <p>Your ${booking.transportType} booking from ${booking.transportDetails.source} to ${booking.transportDetails.destination} (PNR: ${booking.pnr}) has been successfully cancelled.</p>
        <p><strong>Cancellation Number:</strong> ${cancellationNumber}</p>
        <p>Your refund has been initiated (Simulation Only).</p>
        <br>
        <p>Thank you for using AI Ticket Supporter!</p>
      `
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('Cancellation email sent: ' + info.messageId);
      return info;
    } catch (error) {
      console.error('Error sending cancellation email:', error);
      throw error;
    }
  }
}

module.exports = new EmailService();

const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFGenerator {
  generateTicket(booking, ticketNumber, qrPath, ticketPath) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const writeStream = fs.createWriteStream(ticketPath);
        
        doc.pipe(writeStream);

        // Add company logo or header
        doc.fontSize(20).text('AI Ticket Supporter', { align: 'center' });
        doc.moveDown();
        
        const departureDate = new Date(booking.transportDetails.departureTime || booking.createdAt);

        const arrivalDate = new Date(booking.transportDetails.arrivalTime || booking.createdAt);

        booking.passengerDetails.forEach((p, index) => {
          if (index > 0) doc.moveDown();
          doc.fontSize(14).text(`Ticket Number: ${ticketNumber}`);
          doc.text(`PNR Number: ${booking.pnr}`);
          doc.text(`Passenger Name: ${p.name}`);
          doc.text(`Age: ${p.age}`);
          doc.text(`Gender: ${p.gender}`);
          doc.text(`Transport Type: ${booking.transportType}`);
          if (booking.transportType.toLowerCase() === 'train') {
            doc.text(`Coach Number: ${p.coachNumber || 'N/A'}`);
          }
          doc.text(`Seat Number: ${p.seatNumber || 'N/A'}`);
          doc.text(`Source: ${booking.transportDetails.source}`);
          doc.text(`Destination: ${booking.transportDetails.destination}`);
          doc.text(`Departure Time: ${departureDate.toLocaleString('en-GB')}`);
          doc.text(`Arrival Time: ${arrivalDate.toLocaleString('en-GB')}`);
          doc.text(`Status: ${booking.bookingStatus}`);
          doc.text(`Payment Status: ${booking.paymentStatus}`);
          doc.moveDown();
        });
        
        doc.moveDown();
        
        // Add QR Code
        if (fs.existsSync(qrPath)) {
          doc.image(qrPath, {
            fit: [100, 100],
            align: 'center'
          });
        }

        doc.end();

        writeStream.on('finish', () => resolve(true));
        writeStream.on('error', (err) => reject(err));
      } catch (error) {
        reject(error);
      }
    });
  }
}

module.exports = new PDFGenerator();

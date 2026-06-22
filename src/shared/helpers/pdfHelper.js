const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class PDFGenerator {
  generateTicket(booking, ticketPath) {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument();
        const writeStream = fs.createWriteStream(ticketPath);
        
        doc.pipe(writeStream);

        // Add company logo or header
        doc.fontSize(20).text('AI Ticket Supporter', { align: 'center' });
        doc.moveDown();
        
        // Add booking details
        doc.fontSize(14).text(`Booking Reference: ${booking.pnr}`);
        doc.text(`Transport Type: ${booking.transportType}`);
        doc.text(`Status: ${booking.bookingStatus}`);
        doc.moveDown();

        // Transport Details
        doc.fontSize(12).text(`Source: ${booking.transportDetails.source}`);
        doc.text(`Destination: ${booking.transportDetails.destination}`);
        doc.text(`Date: ${new Date(booking.transportDetails.date || booking.createdAt).toLocaleDateString()}`);
        doc.moveDown();

        // Passenger Details
        doc.text('Passengers:');
        booking.passengerDetails.forEach((p, index) => {
          doc.text(`${index + 1}. ${p.name} (Age: ${p.age}, Gender: ${p.gender})`);
        });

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

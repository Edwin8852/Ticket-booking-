class SMSService {
  async sendSMS(mobileNumber, message) {
    // In a real app, integrate Twilio, MSG91, or AWS SNS here
    console.log(`[MOCK SMS] To: ${mobileNumber} | Message: ${message}`);
    return true;
  }

  async sendBookingConfirmationSMS(mobileNumber, pnr) {
    const message = `Your booking is confirmed! PNR: ${pnr}. Check your email for the ticket. - AI Ticket Supporter`;
    return this.sendSMS(mobileNumber, message);
  }
}

module.exports = new SMSService();

const transporter = require('../../config/mail');
const env = require('../../config/env');

class TestController {
  async testEmail(req, res) {
    try {
      const recipient = process.env.MAIL_USER;
      
      if (!recipient) {
        throw new Error('MAIL_USER is not defined in the environment variables.');
      }

      const mailOptions = {
        from: `"AI Ticket Supporter" <${recipient}>`,
        to: recipient,
        subject: 'AI Ticket Supporter - Email Test',
        text: `Hello,\n\nThis is a test email from the AI Ticket Supporter backend.\n\nIf you received this email successfully, the Nodemailer configuration is working correctly.`
      };

      console.log(`Attempting to send test email to: ${recipient}...`);
      
      const info = await transporter.sendMail(mailOptions);
      
      console.log('Test email sent successfully: ' + info.messageId);

      res.status(200).json({
        success: true,
        message: 'Test email sent successfully'
      });
    } catch (error) {
      console.error('Error sending test email:', error);
      res.status(500).json({
        success: false,
        message: 'Email sending failed',
        error: error.message || error.toString()
      });
    }
  }
}

module.exports = new TestController();

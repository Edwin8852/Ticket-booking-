const nodemailer = require('nodemailer');
const env = require('./env');

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.ethereal.email',
  port: process.env.MAIL_PORT || 587,
  auth: {
    user: process.env.MAIL_USER || 'ethereal_user',
    pass: process.env.MAIL_PASS || 'ethereal_password',
  },
});

module.exports = transporter;

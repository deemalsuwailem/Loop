const axios = require('axios');

/**
 * Send an email via the Resend API.
 *
 * @param {Object} options
 * @param {string} options.email    - Recipient email address
 * @param {string} options.subject  - Email subject
 * @param {string} options.html     - HTML body of the email
 */
const sendEmail = async (options) => {
  const response = await axios.post(
    'https://api.resend.com/emails',
    {
      from: 'Loop Event Management <founder@dotsinc.org>',
      to: options.email,
      subject: options.subject,
      html: options.html,
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
    }
  );

  console.log('Email sent via Resend:', response.data.id);
};

module.exports = sendEmail;

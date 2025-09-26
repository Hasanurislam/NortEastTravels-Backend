const nodemailer = require("nodemailer");

/**
 * Sends an email using Nodemailer.
 * @param {string} to The recipient's email address.
 * @param {string} subject The subject of the email.
 * @param {string} text The plain text body of the email.
 */
const sendEmail = async (to, subject, text) => {
  try {
  
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      
      secure: process.env.EMAIL_PORT == 465, 
      auth: {
        user: process.env.EMAIL_USER, // Gmail address
        pass: process.env.EMAIL_PASS, // Gmail App Password
      },
    });

    // 2. Define the email options
    const mailOptions = {
      from: `"Northeast Travels" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      text: text,
    };

    // 3. Send the email
    await transporter.sendMail(mailOptions);
    console.log("Email sent successfully to:", to);

  } catch (error) {
    console.error("Error sending email:", error);
    
    throw new Error("Email could not be sent due to server configuration.");
  }
};

module.exports = sendEmail;

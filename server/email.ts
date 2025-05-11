import nodemailer from 'nodemailer';
import { Reservation } from '@shared/schema';
import { RESTAURANT_INFO } from '../client/src/lib/constants';

// Check if required environment variables are set
if (!process.env.GMAIL_EMAIL || !process.env.GMAIL_APP_PASSWORD) {
  console.warn('Email service: GMAIL_EMAIL or GMAIL_APP_PASSWORD environment variables not set. Email notifications will not be sent.');
}

// Create transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_EMAIL,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

// Verify transporter connection
transporter.verify()
  .then(() => console.log('Email service ready to send emails'))
  .catch((error: Error) => console.error('Email service error:', error));

/**
 * Format a date in a human-readable format
 */
function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Send a contact form email
 */
export async function sendContactFormEmail(name: string, email: string, subject: string, message: string): Promise<boolean> {
  try {
    if (!process.env.GMAIL_EMAIL || !process.env.GMAIL_APP_PASSWORD) {
      console.warn('Contact email not sent: Missing email credentials');
      return false;
    }

    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #7d0910; margin-bottom: 5px;">Andy's Grillhouse</h1>
          <p style="color: #666; font-size: 14px;">Website Contact Form Submission</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2 style="color: #333;">New Contact Form Message</h2>
          <p style="color: #666; line-height: 1.5;">
            You have received a new message from the website contact form.
          </p>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 30px;">
          <p style="margin: 5px 0;"><strong>Name:</strong> ${name}</p>
          <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 5px 0;"><strong>Subject:</strong> ${subject}</p>
          <p style="margin: 15px 0;"><strong>Message:</strong></p>
          <p style="margin: 5px 0; padding: 10px; background-color: #fff; border-radius: 5px;">${message}</p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">
            This is an automated email from your website contact form.<br>
            &copy; ${new Date().getFullYear()} Andy's Grillhouse. All rights reserved.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"Andy's Grillhouse Website" <${process.env.GMAIL_EMAIL}>`,
      to: "andysgrillhouse@yahoo.com",
      bcc: "ninz@mymarketingassistant.com.au",
      replyTo: email,
      subject: `Website Contact: ${subject}`,
      html: emailContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Contact form email sent:', info.messageId);
    console.log('Contact email sent to restaurant:', 'andysgrillhouse@yahoo.com');
    console.log('Contact from customer:', email);
    console.log('Contact BCC to marketing:', 'ninz@mymarketingassistant.com.au');
    return true;
  } catch (error) {
    console.error('Error sending contact email:', error);
    return false;
  }
}

/**
 * Send a reservation confirmation email
 */
export async function sendReservationConfirmation(reservation: Reservation, tableName: string, tableZone?: string): Promise<boolean> {
  try {
    if (!process.env.GMAIL_EMAIL || !process.env.GMAIL_APP_PASSWORD) {
      console.warn('Email not sent: Missing email credentials');
      return false;
    }

    const date = formatDate(reservation.date);
    const emailContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #7d0910; margin-bottom: 5px;">Andy's Grillhouse</h1>
          <p style="color: #666; font-size: 14px;">${RESTAURANT_INFO.address}</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h2 style="color: #333;">Reservation Confirmation</h2>
          <p style="color: #666; line-height: 1.5;">
            Dear ${reservation.name},<br><br>
            Thank you for choosing Andy's Grillhouse. Your reservation has been confirmed with the following details:
          </p>
        </div>
        
        <div style="background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin-bottom: 30px;">
          <p style="margin: 5px 0;"><strong>Reservation #:</strong> ${reservation.id}</p>
          <p style="margin: 5px 0;"><strong>Date:</strong> ${date}</p>
          <p style="margin: 5px 0;"><strong>Time:</strong> ${reservation.time}</p>
          <p style="margin: 5px 0;"><strong>Party Size:</strong> ${reservation.guests} people</p>
          <p style="margin: 5px 0;"><strong>Table:</strong> ${tableName}</p>
          ${tableZone ? `<p style="margin: 5px 0;"><strong>Location:</strong> ${tableZone}</p>` : ''}
          <p style="margin: 5px 0;"><strong>Special Requests:</strong> ${reservation.specialRequests || 'None'}</p>
        </div>
        
        <div style="margin-bottom: 30px;">
          <h3 style="color: #7d0910;">Need to modify or cancel?</h3>
          <p style="color: #666; line-height: 1.5;">
            Please call us at ${RESTAURANT_INFO.phone} to modify or cancel your reservation.
            We kindly ask for at least 24 hours notice for cancellations.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #eee;">
          <p style="color: #999; font-size: 12px;">
            This is an automated email. Please do not reply to this message.<br>
            &copy; ${new Date().getFullYear()} Andy's Grillhouse. All rights reserved.
          </p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: `"Andy's Grillhouse" <${process.env.GMAIL_EMAIL}>`,
      to: reservation.email,
      cc: "andysgrillhouse@yahoo.com",
      bcc: "ninz@mymarketingassistant.com.au",
      subject: 'Your Reservation at Andy\'s Grillhouse',
      html: emailContent
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    console.log('Email sent to customer:', reservation.email);
    console.log('Email CC to restaurant:', 'andysgrillhouse@yahoo.com');
    console.log('Email BCC to marketing:', 'ninz@mymarketingassistant.com.au');
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}
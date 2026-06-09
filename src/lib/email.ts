import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  return transporter.sendMail({
    from: process.env.EMAIL_FROM || "BestPickPro <noreply@bestpickpro.com>",
    to,
    subject,
    html,
  });
}

export function welcomeEmailHtml(name: string) {
  return `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8" /></head>
    <body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px;">
        <h1 style="color: #0ea5e9;">Welcome to BestPickPro! 🎉</h1>
        <p>Hi ${name},</p>
        <p>Thank you for joining BestPickPro — your go-to source for expert product reviews and comparisons.</p>
        <p>Here's what you can do:</p>
        <ul>
          <li>Save products to your wishlist</li>
          <li>Get personalized recommendations</li>
          <li>Access exclusive deals</li>
          <li>Stay updated with our newsletter</li>
        </ul>
        <a href="${process.env.NEXT_PUBLIC_SITE_URL}"
           style="background: #0ea5e9; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin-top: 20px;">
          Start Exploring
        </a>
        <p style="color: #666; margin-top: 30px; font-size: 12px;">
          You're receiving this email because you signed up at BestPickPro.
        </p>
      </div>
    </body>
    </html>
  `;
}

export function newsletterConfirmHtml(token: string) {
  const confirmUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/api/newsletter/confirm?token=${token}`;
  return `
    <!DOCTYPE html>
    <html>
    <body style="font-family: Arial, sans-serif; background: #f9f9f9; padding: 20px;">
      <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; padding: 40px;">
        <h2 style="color: #0ea5e9;">Confirm Your Subscription</h2>
        <p>Thanks for subscribing to the BestPickPro newsletter!</p>
        <p>Click the button below to confirm your subscription and start receiving expert reviews.</p>
        <a href="${confirmUrl}"
           style="background: #0ea5e9; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block; margin-top: 20px;">
          Confirm Subscription
        </a>
        <p style="color: #999; font-size: 12px; margin-top: 20px;">
          If you didn't request this, you can safely ignore this email.
        </p>
      </div>
    </body>
    </html>
  `;
}

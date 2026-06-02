const nodemailer = require('nodemailer');

const EMAIL_USER = process.env.EMAIL_USER || 'madhavsaiv789@gmail.com';
const EMAIL_PASS = process.env.EMAIL_PASS || 'ncjj aobv wpmr vzrg';

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS
  }
});

// Send notification on new user signup
exports.sendNewUserAlert = async (user) => {
  const mailOptions = {
    from: `"JoSAA Buddy Alerts" <${EMAIL_USER}>`,
    to: 'madhavsaiv789@gmail.com',
    subject: '🔔 Alert: New User Signup registered',
    html: `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #1e293b;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">New Student Registered</h2>
        <p>A new student has created an account on the JoSAA AI Counsellor platform.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold; width: 150px;">Name</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${user.name}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Email</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${user.email}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">CRL Rank</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">#${user.crlRank}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Category</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${user.category} ${user.categoryRank ? `(#${user.categoryRank})` : ''}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Home State</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${user.homeState}</td>
          </tr>
        </table>
        <p style="margin-top: 20px; font-size: 11px; color: #64748b;">This is an automated system security notification.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('New User signup notification email successfully sent.');
  } catch (error) {
    console.error('Error sending user registration email alert:', error);
  }
};

// Send notification on every login
exports.sendLoginAlert = async (user, clientInfo = {}) => {
  const dateStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const mailOptions = {
    from: `"JoSAA Buddy Security" <${EMAIL_USER}>`,
    to: 'madhavsaiv789@gmail.com',
    subject: '🔐 Security Alert: Successful Login Detected',
    html: `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #1e293b;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">User Logged In</h2>
        <p>A login event occurred on the JoSAA AI Counsellor portal.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold; width: 150px;">Account Holder</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${user.name} (${user.email})</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Timestamp (IST)</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${dateStr}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">IP Address</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${clientInfo.ip || 'N/A'}</td>
          </tr>
          <tr>
            <td style="padding: 8px; border: 1px solid #e2e8f0; font-weight: bold;">Browser / Device</td>
            <td style="padding: 8px; border: 1px solid #e2e8f0;">${clientInfo.userAgent || 'N/A'}</td>
          </tr>
        </table>
        <p style="margin-top: 20px; font-size: 11px; color: #64748b;">This is an automated system security alert.</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Login notification email successfully sent.');
  } catch (error) {
    console.error('Error sending login email alert:', error);
  }
};

// Send real password reset email
exports.sendPasswordResetEmail = async (email, resetToken) => {
  // Use a fallback domain, in production it would read VITE_FRONTEND_URL
  const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
  const mailOptions = {
    from: `"JoSAA Buddy Support" <${EMAIL_USER}>`,
    to: email,
    subject: '🔑 Request: Reset Your Account Password',
    html: `
      <div style="font-family: sans-serif; padding: 20px; line-height: 1.6; color: #1e293b;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px;">Reset Your Password</h2>
        <p>You are receiving this email because you requested a password recovery link for your JoSAA AI Counsellor account.</p>
        <p>Please click the button below to set a new password. This link will expire in 10 minutes:</p>
        <div style="margin: 25px 0;">
          <a href="${resetUrl}" style="background-color: #4f46e5; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">Reset Password</a>
        </div>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin-top: 20px;" />
        <p style="font-size: 11px; color: #64748b;">If the button above does not work, copy and paste this URL into your browser:</p>
        <p style="font-size: 11px; word-break: break-all; color: #4f46e5;">${resetUrl}</p>
      </div>
    `
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log('Password reset instruction email successfully sent to', email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to deliver password recovery email.');
  }
};

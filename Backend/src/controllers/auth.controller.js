const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const Organizer = require('../models/Organizer');
const sendEmail = require('../utils/sendEmail');

// Mirror frontend detectRoleFromEmail logic
const detectRole = (email) => {
  if (/^admin@iau\.edu\.sa$/.test(email))  return 'ADMIN';
  if (/^[0-9]+@iau\.edu\.sa$/.test(email)) return 'STUDENT';
  if (/^.+@iau\.edu\.sa$/.test(email))     return 'ORGANIZER';
  if (/^.+@gmail\.com$/.test(email))       return 'EXTERNAL_ORGANIZER';
  return null;
};

const sendToken = (user, code, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
  res.status(code).json({
    success: true,
    token,
    user: {
      id:           user._id,
      firstName:    user.firstName,
      lastName:     user.lastName,
      fullName:     user.fullName,
      displayName:  user.displayName,
      email:        user.email,
      role:         user.role,
      universityId: user.universityId,
      organization: user.organization,
      bio:          user.bio,
      description:  user.description,
      xAccount:     user.xAccount,
      linkedIn:     user.linkedIn,
    },
  });
};

// POST /api/auth/register
exports.register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, organization } = req.body;

    if (!firstName || !lastName || !email || !password)
      return res.status(400).json({ success: false, message: 'firstName, lastName, email and password are required' });

    const role = detectRole(email);
    if (!role)
      return res.status(400).json({ success: false, message: 'Email domain not recognized. Use @iau.edu.sa or @gmail.com' });

    if (await User.findOne({ email }))
      return res.status(400).json({ success: false, message: 'Email already registered' });

    const universityId = role === 'STUDENT' ? email.split('@')[0] : 'N/A';

    const user = await User.create({
      firstName,
      lastName,
      displayName: firstName,
      email, password, role, universityId,
      organization: organization || 'N/A',
    });

    if (role === 'ORGANIZER' || role === 'EXTERNAL_ORGANIZER') {
      await Organizer.create({ userId: user._id, name: `${firstName} ${lastName}`, email });
    }

    sendToken(user, 201, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password required' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });

    sendToken(user, 200, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/forgot-password
exports.forgotPassword = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ success: false, message: 'No account with that email' });

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetPasswordToken = crypto.createHash('sha256').update(otp).digest('hex');
    user.resetPasswordExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save({ validateBeforeSave: false });

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 0; background-color: #f0ebf5; }
            .container { max-width: 480px; margin: 40px auto; background: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 24px rgba(116,82,150,0.12); }
            .header { background: linear-gradient(135deg, #745296 0%, #9b6dc7 100%); padding: 32px 32px 24px; text-align: center; }
            .header h1 { color: #ffffff; margin: 0; font-size: 26px; font-weight: 700; letter-spacing: -0.5px; }
            .header p { color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px; }
            .body { padding: 32px; }
            .greeting { font-size: 16px; color: #333333; margin-bottom: 16px; }
            .otp-box { background: #f0ebf5; border-radius: 12px; padding: 24px; text-align: center; margin: 24px 0; }
            .otp-label { font-size: 13px; color: #745296; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 12px; }
            .otp-code { font-size: 42px; font-weight: 700; color: #745296; letter-spacing: 8px; }
            .info { font-size: 14px; color: #6b7280; line-height: 1.6; }
            .warning { font-size: 13px; color: #e53e3e; margin-top: 16px; }
            .footer { background: #f9f9f9; padding: 20px 32px; text-align: center; border-top: 1px solid #f0f0f0; }
            .footer p { font-size: 12px; color: #aaaaaa; margin: 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔒 Password Reset</h1>
              <p>Loop Event Management — Keep moving forward</p>
            </div>
            <div class="body">
              <p class="greeting">Hello,</p>
              <p class="info">We received a request to reset the password for your Loop Event Management account. Use the OTP below to complete your password reset.</p>
              <div class="otp-box">
                <div class="otp-label">Your One-Time Password</div>
                <div class="otp-code">${otp}</div>
              </div>
              <p class="info">Enter this OTP in the Loop Event Management app to reset your password.</p>
              <p class="warning">⚠️ This OTP is valid for <strong>10 minutes</strong> and can only be used once. If you did not request a password reset, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Loop Event Management. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Loop Event Management — Your Password Reset OTP',
        html,
      });

      res.json({ success: true, message: 'OTP sent to your email' });
    } catch (err) {
      console.log('Error sending email:', err);
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({ success: false, message: 'Email could not be sent' });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/reset-password
exports.resetPassword = async (req, res) => {
  try {
    const hashed = crypto.createHash('sha256').update(req.body.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });
    if (!user) return res.status(400).json({ success: false, message: 'Invalid or expired token' });

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    sendToken(user, 200, res);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

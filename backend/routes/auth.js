const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  const { username, email, password, phone, fitnessLevel } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  const validLevels = ['beginner', 'intermediate', 'advanced'];
  const level = validLevels.includes(fitnessLevel) ? fitnessLevel : 'beginner';
  if (username.length < 3) {
    return res.status(400).json({ message: 'Username must be at least 3 characters' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: 'Invalid email format' });
  }

  const cleanPhone = phone ? phone.replace(/\s+/g, '') : null;

  try {
    const existing = await pool.query(
      'SELECT id FROM users WHERE LOWER(username) = $1',
      [username.toLowerCase()]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ message: 'Username already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash, phone_number, fitness_level)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, username, email, streak, longest_streak, total_workouts, fitness_level, created_at`,
      [username, email.toLowerCase(), passwordHash, cleanPhone, level]
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    res.status(201).json({ token, user });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error during registration' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1)',
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );

    const { password_hash, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// POST /api/auth/forgot-password
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, username FROM users WHERE email = $1',
      [email.toLowerCase()]
    );

    // Always return success to prevent email enumeration
    if (result.rows.length === 0) {
      return res.json({ message: 'If that email exists, a reset link has been sent' });
    }

    const user = result.rows[0];
    const token = crypto.randomBytes(4).toString('hex').toUpperCase();
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    // Invalidate existing tokens
    await pool.query(
      'UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1',
      [user.id]
    );

    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, token, expiresAt]
    );

    // Respond immediately so the user isn't waiting
    res.json({
      message: 'If that email exists, a reset link has been sent',
    });

    // Send email in the background
    if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT),
        secure: false,
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      });
      transporter.sendMail({
        from: `FitTime <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'FitTime — Password Reset',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto;">
            <h2 style="color: #FF6B00;">FitTime Password Reset</h2>
            <p>Hi <strong>${user.username}</strong>,</p>
            <p>Your password reset token is:</p>
            <div style="background: #f0f0f0; padding: 16px; border-radius: 8px; font-size: 20px; font-weight: bold; letter-spacing: 2px; text-align: center;">
              ${token}
            </div>
            <p>This token expires in <strong>1 hour</strong>.</p>
            <p>If you didn't request a password reset, you can safely ignore this email.</p>
          </div>
        `,
      }).catch(emailErr => console.error('Email send error:', emailErr));
    }
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  const { token, newPassword } = req.body;

  if (!token || !newPassword) {
    return res.status(400).json({ message: 'Token and new password are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM password_reset_tokens WHERE UPPER(token) = UPPER($1) AND used = FALSE AND expires_at > NOW()',
      [token]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    const resetToken = result.rows[0];
    const passwordHash = await bcrypt.hash(newPassword, 12);

    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, resetToken.user_id]);
    await pool.query('UPDATE password_reset_tokens SET used = TRUE WHERE id = $1', [resetToken.id]);

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/forgot-password-phone
router.post('/forgot-password-phone', async (req, res) => {
  const { phone, username } = req.body;
  if (!phone) return res.status(400).json({ message: 'Phone number is required' });
  if (!username) return res.status(400).json({ message: 'Username is required' });

  const clean = phone.replace(/\s+/g, '');
  try {
    const result = await pool.query(
      'SELECT id FROM users WHERE phone_number = $1 AND LOWER(username) = LOWER($2)',
      [clean, username.trim()]
    );
    if (result.rows.length === 0) {
      return res.json({ message: 'If that combination is registered, you will receive an OTP.' });
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate old OTPs for this number
    await pool.query('UPDATE phone_otps SET used = TRUE WHERE phone_number = $1', [clean]);
    await pool.query(
      'INSERT INTO phone_otps (phone_number, otp, expires_at) VALUES ($1, $2, $3)',
      [clean, otp, expiresAt]
    );

    // Send via Twilio
    if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER) {
      try {
        const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
        await twilio.messages.create({
          body: `Your FitTime reset code is: ${otp}. Valid for 10 minutes.`,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: clean,
        });
        console.log(`[Twilio] SMS sent to ${clean}`);
      } catch (smsErr) {
        console.error('[Twilio error]', smsErr.message);
      }
    } else {
      console.warn('[SMS] Twilio credentials not set — OTP not sent via SMS');
    }

    res.json({
      message: 'If that number is registered, you will receive an OTP.',
      ...(process.env.NODE_ENV === 'development' && { otp }),
    });
  } catch (err) {
    console.error('Phone OTP error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/auth/verify-phone-otp
router.post('/verify-phone-otp', async (req, res) => {
  const { phone, otp, username } = req.body;
  if (!phone || !otp || !username) return res.status(400).json({ message: 'Phone, OTP and username are required' });

  const clean = phone.replace(/\s+/g, '');
  try {
    const result = await pool.query(
      'SELECT * FROM phone_otps WHERE phone_number = $1 AND otp = $2 AND used = FALSE AND expires_at > NOW()',
      [clean, otp]
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Invalid or expired code' });
    }

    // Mark OTP used
    await pool.query('UPDATE phone_otps SET used = TRUE WHERE id = $1', [result.rows[0].id]);

    // Look up the specific account by phone + username
    const userResult = await pool.query(
      'SELECT id FROM users WHERE phone_number = $1 AND LOWER(username) = LOWER($2)',
      [clean, username.trim()]
    );
    const user = userResult.rows[0];
    const resetToken = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 min to set new password

    await pool.query('UPDATE password_reset_tokens SET used = TRUE WHERE user_id = $1', [user.id]);
    await pool.query(
      'INSERT INTO password_reset_tokens (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, resetToken, expiresAt]
    );

    res.json({ message: 'OTP verified', resetToken });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/auth/change-password (authenticated)
router.put('/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new passwords are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }

  try {
    const result = await pool.query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
    const isMatch = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await pool.query('UPDATE users SET password_hash = $1 WHERE id = $2', [passwordHash, req.user.id]);

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const gmailService = require('../services/gmail.service');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const { google } = require('googleapis');

// Generates JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// Initiates the Google OAuth flow
router.get('/google', (req, res) => {
  const url = gmailService.getAuthUrl();
  res.redirect(url);
});

// Handles the OAuth callback
router.get('/google/callback', async (req, res) => {
  const { code } = req.query;

  if (!code) {
    return res.status(400).send('No authorization code provided');
  }

  try {
    const tokens = await gmailService.getTokens(code);
    
    // Get user info from Google
    const oauth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      'http://localhost:5000/api/auth/google/callback'
    );
    oauth2Client.setCredentials(tokens);
    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: 'v2'
    });
    const userInfo = await oauth2.userinfo.get();
    const { email, name, id: googleId } = userInfo.data;

    // Find or create user
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        email,
        name,
        googleId,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
      });
    } else {
      user.accessToken = tokens.access_token;
      if (tokens.refresh_token) {
        user.refreshToken = tokens.refresh_token;
      }
      await user.save();
    }

    // Generate JWT
    const token = generateToken(user._id);

    // Redirect to frontend with token
    res.redirect(`http://localhost:3000/auth/callback?token=${token}`);

  } catch (error) {
    console.error('Error during authentication:', error);
    res.status(500).send('Authentication failed');
  }
});

module.exports = router;

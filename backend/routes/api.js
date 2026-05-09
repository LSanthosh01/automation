const express = require('express');
const router = express.Router();
const aiService = require('../services/ai.service');
const emailController = require('../controllers/email.controller');
const reminderController = require('../controllers/reminder.controller');
const { protect } = require('../middleware/auth');

// Get Current User
router.get('/auth/me', protect, (req, res) => {
  res.json(req.user);
});

// Health Check
router.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'API is running' });
});

// Real Endpoints using Controller
router.post('/emails/sync', protect, emailController.syncEmails);
router.get('/emails', protect, emailController.getEmails);
router.get('/tasks', protect, emailController.getTasks);
router.get('/stats', protect, emailController.getStats);
router.post('/emails/compose', protect, emailController.composeEmail);
router.post('/emails/send', protect, emailController.sendEmail);

// Reminder Endpoints
router.post('/reminders', protect, reminderController.createReminder);
router.get('/reminders', protect, reminderController.getReminders);
router.put('/reminders/:id/read', protect, reminderController.markAsRead);
router.delete('/reminders/:id', protect, reminderController.deleteReminder);

// AI Generate Reply Endpoint
router.post('/ai/generate-reply', protect, async (req, res) => {
  const { emailBody, tone } = req.body;
  if (!emailBody) {
    return res.status(400).json({ error: 'emailBody is required' });
  }

  try {
    const options = await aiService.generateReply(emailBody, tone || 'professional');
    res.json({ options });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

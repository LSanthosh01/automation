const gmailService = require('../services/gmail.service');
const aiService = require('../services/ai.service');
const Email = require('../models/Email');
const Task = require('../models/Task');

// Trigger manual sync with Gmail
exports.syncEmails = async (req, res) => {
  try {
    const recentEmails = await gmailService.fetchRecentEmails(req.user, 5); 
    const syncedEmails = [];

    for (let rawEmail of recentEmails) {
      const existing = await Email.findOne({ messageId: rawEmail.messageId, userId: req.user._id });
      if (existing) continue;

      const aiClassification = await aiService.classifyEmail(rawEmail.snippet, rawEmail.subject);

      const newEmail = new Email({
        userId: req.user._id,
        messageId: rawEmail.messageId,
        threadId: rawEmail.threadId,
        from: rawEmail.from,
        subject: rawEmail.subject,
        snippet: rawEmail.snippet,
        body: rawEmail.body,
        category: aiClassification.category,
        priority: aiClassification.priority,
        intent: aiClassification.intent,
        receivedAt: new Date(rawEmail.date)
      });

      try {
        await newEmail.save();
        syncedEmails.push(newEmail);

        // Extract and save tasks
        const textToExtractFrom = rawEmail.body || rawEmail.snippet;
        const extractedTasks = await aiService.extractTasks(textToExtractFrom);
        for (let taskData of extractedTasks) {
          const newTask = new Task({
            userId: req.user._id,
            sourceEmailId: newEmail._id,
            title: taskData.title,
            description: taskData.description,
            status: 'Pending'
          });
          await newTask.save();
        }
      } catch (err) {
        if (err.code === 11000) {
          console.log(`Duplicate messageId detected for ${rawEmail.messageId}, skipping...`);
          continue;
        }
        throw err;
      }
    }

    res.json({ 
      status: 'success', 
      message: `Synced ${syncedEmails.length} new emails`,
      syncedEmails 
    });

  } catch (error) {
    console.error('Sync Error:', error);
    if (error.code === 'ENOTFOUND') {
      return res.status(503).json({ 
        error: 'Network Error: Cannot reach Google servers. Please check your internet connection or disable your VPN/Proxy.' 
      });
    }
    res.status(500).json({ error: error.message });
  }
};

// Fetch emails for the dashboard
exports.getEmails = async (req, res) => {
  try {
    const emails = await Email.find({ userId: req.user._id }).sort({ receivedAt: -1 }).limit(50);
    res.json(emails);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Fetch extracted tasks
exports.getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get stats for the dashboard
exports.getStats = async (req, res) => {
  try {
    const totalProcessed = await Email.countDocuments({ userId: req.user._id });
    const urgent = await Email.countDocuments({ userId: req.user._id, category: 'Urgent' });
    const automated = await Email.countDocuments({ userId: req.user._id, category: 'Support' }); 
    const tasksExtracted = await Task.countDocuments({ userId: req.user._id });
    
    res.json({
      totalProcessed,
      urgent,
      automated,
      tasksExtracted
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Compose email with AI
exports.composeEmail = async (req, res) => {
  const { recipient, purpose, tone } = req.body;
  if (!recipient || !purpose) {
    return res.status(400).json({ error: 'Recipient and purpose are required.' });
  }

  try {
    const draft = await aiService.composeEmail(recipient, purpose, tone);
    res.json(draft);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Send email via Gmail
exports.sendEmail = async (req, res) => {
  const { to, subject, body, attachments } = req.body;
  if (!to || !subject || !body) {
    return res.status(400).json({ error: 'To, subject, and body are required.' });
  }

  try {
    const result = await gmailService.sendEmail(req.user, to, subject, body, attachments);
    res.json({ status: 'success', message: 'Email sent successfully!', result });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const cron = require('node-cron');
const Reminder = require('../models/Reminder');
const User = require('../models/User');
const gmailService = require('./gmail.service');
const twilio = require('twilio');

// Initialize Twilio client if credentials are provided in .env
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log('Twilio client initialized successfully.');
  } catch (error) {
    console.error('Failed to initialize Twilio client:', error.message);
  }
}

const startCronJob = () => {
  // Run every minute
  cron.schedule('* * * * *', async () => {
    try {
      const now = new Date();
      // Find reminders that are due and haven't been sent yet
      const dueReminders = await Reminder.find({
        date: { $lte: now },
        isSent: false
      });

      for (const reminder of dueReminders) {
        try {
          const user = await User.findById(reminder.userId);
          if (user) {
            const subject = `Reminder: ${reminder.title}`;
            const body = `Hi ${user.name},\n\nThis is a reminder for: ${reminder.title}\n\nDescription: ${reminder.description || 'No description provided.'}\n\nTime: ${reminder.date.toLocaleString()}\n\nRegards,\nXenos AI`;
            
            await gmailService.sendEmail(user, user.email, subject, body);
            
            // Send mobile notification if number is provided
            if (reminder.mobileNumber) {
              if (twilioClient && process.env.TWILIO_PHONE_NUMBER) {
                // Send SMS
                try {
                  await twilioClient.messages.create({
                    body: `Xenos AI Reminder: ${reminder.title} at ${reminder.date.toLocaleString()}`,
                    from: process.env.TWILIO_PHONE_NUMBER,
                    to: reminder.mobileNumber
                  });
                  console.log(`[Twilio SMS] Successfully sent to: ${reminder.mobileNumber}`);
                } catch (smsError) {
                  console.error(`[Twilio SMS Error] Failed to send to ${reminder.mobileNumber}:`, smsError.message);
                }
                
                // Make Voice Call
                try {
                  await twilioClient.calls.create({
                    twiml: `<Response><Say>Hello ${user.name}, this is an automated reminder from Xenos AI for your task: ${reminder.title}. Have a great day!</Say></Response>`,
                    to: reminder.mobileNumber,
                    from: process.env.TWILIO_PHONE_NUMBER
                  });
                  console.log(`[Twilio Call] Successfully initiated to: ${reminder.mobileNumber}`);
                } catch (callError) {
                  console.error(`[Twilio Call Error] Failed to initiate to ${reminder.mobileNumber}:`, callError.message);
                }
              } else {
                console.log(`\n=================================================`);
                console.log(`[SIMULATED SMS/CALL] Sending to: ${reminder.mobileNumber}`);
                console.log(`Message/Voice: Reminder - ${reminder.title} at ${reminder.date.toLocaleString()}`);
                console.log(`(Configure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env to enable actual SMS/Calls)`);
                console.log(`=================================================\n`);
              }
            }
            
            // Delete the completed reminder
            await Reminder.findByIdAndDelete(reminder._id);
            console.log(`Reminder email sent and reminder deleted for: ${reminder.title} to ${user.email}`);
          }
        } catch (err) {
          console.error(`Failed to process reminder ${reminder._id}:`, err);
        }
      }
    } catch (error) {
      console.error('Error in cron job:', error);
    }
  });

  console.log('Reminder cron job started.');
};

module.exports = { startCronJob };

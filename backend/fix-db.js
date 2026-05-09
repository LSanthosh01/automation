require('dotenv').config();
const mongoose = require('mongoose');

async function fixDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to DB');

  const Email = require('./models/Email');
  const User = require('./models/User');
  const Task = require('./models/Task');

  try {
    await Email.collection.dropIndex('messageId_1');
    console.log('Dropped old messageId_1 index');
  } catch (err) {
    console.log('Index messageId_1 might not exist or already dropped');
  }

  // Find the authenticated user
  const user = await User.findOne();
  if (user) {
    // Re-assign all old emails and tasks to the current user
    const res = await Email.updateMany({}, { $set: { userId: user._id } });
    console.log(`Updated ${res.modifiedCount} emails to belong to user ${user.email}`);

    const resTasks = await Task.updateMany({}, { $set: { userId: user._id } });
    console.log(`Updated ${resTasks.modifiedCount} tasks to belong to user ${user.email}`);
  }

  await Email.syncIndexes();
  console.log('Synced new indexes');

  process.exit(0);
}

fixDB();

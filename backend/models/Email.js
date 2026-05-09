const mongoose = require('mongoose');

const EmailSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  messageId: {
    type: String,
    required: true,
  },
  threadId: {
    type: String,
    required: true,
  },
  from: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  snippet: {
    type: String,
  },
  body: {
    type: String,
  },
  category: {
    type: String,
    default: 'Uncategorized',
  },
  priority: {
    type: String,
    enum: ['High', 'Normal', 'Low'],
    default: 'Normal',
  },
  intent: {
    type: String,
  },
  isActionable: {
    type: Boolean,
    default: false,
  },
  receivedAt: {
    type: Date,
    required: true,
  }
}, { timestamps: true });

EmailSchema.index({ messageId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Email', EmailSchema);

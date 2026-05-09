const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  name: {
    type: String,
    required: true,
  },
  googleId: {
    type: String,
  },
  accessToken: {
    type: String,
  },
  refreshToken: {
    type: String,
  },
  preferences: {
    defaultTone: {
      type: String,
      enum: ['professional', 'friendly', 'concise', 'formal'],
      default: 'professional',
    },
    autoReplyEnabled: {
      type: Boolean,
      default: false,
    }
  }
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);

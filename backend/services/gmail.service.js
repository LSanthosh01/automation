const { google } = require('googleapis');

class GmailService {
  constructor() {
    this.oAuth2Client = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      'http://localhost:5000/api/auth/google/callback'
    );
  }

  // Generate OAuth URL for user consent
  getAuthUrl() {
    return this.oAuth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: [
        'https://www.googleapis.com/auth/gmail.readonly',
        'https://www.googleapis.com/auth/gmail.send',
        'https://www.googleapis.com/auth/userinfo.email',
        'https://www.googleapis.com/auth/userinfo.profile'
      ],
      prompt: 'consent' // Force to get refresh token
    });
  }

  // Get tokens from code
  async getTokens(code) {
    const { tokens } = await this.oAuth2Client.getToken(code);
    return tokens;
  }

  // Helper to get authenticated client per user
  _getAuthClient(user) {
    if (!user || !user.accessToken) {
      throw new Error('Not authenticated with Gmail. Please login first.');
    }
    const authClient = new google.auth.OAuth2(
      process.env.GMAIL_CLIENT_ID,
      process.env.GMAIL_CLIENT_SECRET,
      'http://localhost:5000/api/auth/google/callback'
    );
    authClient.setCredentials({
      access_token: user.accessToken,
      refresh_token: user.refreshToken,
    });
    return authClient;
  }

  // Fetch recent emails
  async fetchRecentEmails(user, maxResults = 10) {
    const authClient = this._getAuthClient(user);
    const gmail = google.gmail({ version: 'v1', auth: authClient });

    try {
      const response = await gmail.users.messages.list({
        userId: 'me',
        maxResults,
        labelIds: ['INBOX'],
      });

      const messages = response.data.messages || [];
      const emailDetails = [];

      for (let message of messages) {
        const msgDetails = await gmail.users.messages.get({
          userId: 'me',
          id: message.id,
          format: 'full',
          metadataHeaders: ['From', 'Subject', 'Date']
        });

        const headers = msgDetails.data.payload.headers;
        const subject = headers.find(h => h.name === 'Subject')?.value;
        const from = headers.find(h => h.name === 'From')?.value;
        const date = headers.find(h => h.name === 'Date')?.value;

        // Extract body
        let bodyData = '';
        const payload = msgDetails.data.payload;
        if (payload.parts) {
          const part = payload.parts.find(p => p.mimeType === 'text/plain') || payload.parts.find(p => p.mimeType === 'text/html');
          if (part && part.body && part.body.data) {
            bodyData = part.body.data;
          } else if (payload.parts[0] && payload.parts[0].parts) {
            // Nested multipart
            const subPart = payload.parts[0].parts.find(p => p.mimeType === 'text/plain');
            if (subPart && subPart.body && subPart.body.data) bodyData = subPart.body.data;
          }
        } else if (payload.body && payload.body.data) {
          bodyData = payload.body.data;
        }

        let bodyText = '';
        if (bodyData) {
          bodyText = Buffer.from(bodyData, 'base64').toString('utf-8');
        }

        emailDetails.push({
          messageId: message.id,
          threadId: message.threadId,
          subject,
          from,
          date,
          snippet: msgDetails.data.snippet,
          body: bodyText
        });
      }

      return emailDetails;
    } catch (error) {
      console.error('Error fetching emails:', error);
      throw error;
    }
  }

  // Send an email (with optional attachments)
  async sendEmail(user, to, subject, body, attachments = []) {
    const authClient = this._getAuthClient(user);
    const gmail = google.gmail({ version: 'v1', auth: authClient });
    const utf8Subject = `=?utf-8?B?${Buffer.from(subject).toString('base64')}?=`;
    let message = '';

    if (attachments && attachments.length > 0) {
      const boundary = 'foo_bar_baz';
      const messageParts = [
        `To: ${to}`,
        `Subject: ${utf8Subject}`,
        'MIME-Version: 1.0',
        `Content-Type: multipart/mixed; boundary="${boundary}"`,
        '',
        `--${boundary}`,
        'Content-Type: text/plain; charset=utf-8',
        'MIME-Version: 1.0',
        '',
        body,
        ''
      ];

      for (let att of attachments) {
        messageParts.push(
          `--${boundary}`,
          `Content-Type: ${att.mimeType}; name="${att.filename}"`,
          'Content-Transfer-Encoding: base64',
          `Content-Disposition: attachment; filename="${att.filename}"`,
          '',
          att.data,
          ''
        );
      }
      messageParts.push(`--${boundary}--`);
      message = messageParts.join('\n');
    } else {
      const messageParts = [
        `To: ${to}`,
        'Content-Type: text/plain; charset=utf-8',
        'MIME-Version: 1.0',
        `Subject: ${utf8Subject}`,
        '',
        body,
      ];
      message = messageParts.join('\n');
    }

    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    try {
      const res = await gmail.users.messages.send({
        userId: 'me',
        requestBody: { raw: encodedMessage },
      });
      return res.data;
    } catch (error) {
      console.error('Error sending email:', error);
      throw error;
    }
  }
}

module.exports = new GmailService();

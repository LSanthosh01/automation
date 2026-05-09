const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = typeof window !== 'undefined' ? sessionStorage.getItem('token') : null;
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` })
  };
};

export const aiService = {
  async generateReply(emailBody, tone) {
    try {
      const response = await fetch(`${API_URL}/ai/generate-reply`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ emailBody, tone }),
      });
      if (!response.ok) throw new Error('Failed to generate reply');
      return await response.json();
    } catch (error) {
      console.error(error);
      return null;
    }
  },
  
  async syncEmails() {
    try {
      const response = await fetch(`${API_URL}/emails/sync`, { 
        method: 'POST',
        headers: getHeaders()
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to sync emails');
      }
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  async getEmails() {
    try {
      const response = await fetch(`${API_URL}/emails`, {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch emails');
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  async getTasks() {
    try {
      const response = await fetch(`${API_URL}/tasks`, {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch tasks');
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  async getStats() {
    try {
      const response = await fetch(`${API_URL}/stats`, {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch stats');
      return await response.json();
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  async composeEmail(recipient, purpose, tone) {
    try {
      const response = await fetch(`${API_URL}/emails/compose`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ recipient, purpose, tone }),
      });
      if (!response.ok) throw new Error('Failed to compose email');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  async sendEmail(to, subject, body, attachments = []) {
    try {
      const response = await fetch(`${API_URL}/emails/send`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ to, subject, body, attachments }),
      });
      if (!response.ok) throw new Error('Failed to send email');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  async getUser() {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch user');
      return await response.json();
    } catch (error) {
      console.error(error);
      return null;
    }
  },

  async getReminders() {
    try {
      const response = await fetch(`${API_URL}/reminders`, {
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Failed to fetch reminders');
      return await response.json();
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  async createReminder(title, description, date, mobileNumber) {
    try {
      const response = await fetch(`${API_URL}/reminders`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ title, description, date, mobileNumber }),
      });
      if (!response.ok) throw new Error('Failed to create reminder');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  },

  async markReminderAsRead(id) {
    try {
      const response = await fetch(`${API_URL}/reminders/${id}/read`, {
        method: 'PUT',
        headers: getHeaders()
      });
      if (!response.ok) throw new Error('Failed to mark reminder as read');
      return await response.json();
    } catch (error) {
      console.error(error);
      throw error;
    }
  }
};

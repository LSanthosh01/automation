const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

// Helper function to call Groq API
async function callGroq(systemPrompt, userMessage) {
  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      model: 'llama-3.1-8b-instant', // Updated supported Groq model
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: 'json_object' }
    });

    return JSON.parse(chatCompletion.choices[0]?.message?.content || '{}');
  } catch (error) {
    console.error('Groq AI API Error:', error);
    throw new Error('Failed to communicate with Groq AI');
  }
}

// Helper to truncate text to prevent exceeding token limits (Roughly 1 token = 4 chars)
const truncateText = (text, maxLength = 2000) => {
  if (text && text.length > maxLength) {
    return text.substring(0, maxLength) + '\n...[Truncated due to length]';
  }
  return text || '';
};

/**
 * Generates email reply options based on the email body and desired tone.
 */
const generateReply = async (emailBody, tone = 'professional') => {
  const systemPrompt = `You are an intelligent email assistant writing a response on behalf of the user.
The user's preferred tone is: ${tone}.
Generate 3 distinct, complete email response options for the user to choose from. 
Ensure they address all questions or topics mentioned in the email context.

Respond ONLY in the following JSON format:
{
  "options": [
    "Response Option 1...",
    "Response Option 2...",
    "Response Option 3..."
  ]
}`;

  const response = await callGroq(systemPrompt, truncateText(emailBody));
  return response.options || [];
};

/**
 * Classifies an incoming email to extract intent and prioritize it.
 */
const classifyEmail = async (emailBody, subject = '') => {
  const systemPrompt = `You are an intelligent email assistant. Analyze the email and categorize it.
Categories: Work, Personal, Spam, Urgent, Promotions, Support, Newsletter.
Priorities: High, Normal, Low.

Respond ONLY in the following JSON format:
{
  "category": "Urgent",
  "priority": "High",
  "intent": "Brief description of the email intent or required action"
}`;

  const message = `Subject: ${subject}\n\nBody: ${truncateText(emailBody)}`;
  const response = await callGroq(systemPrompt, message);
  
  return {
    category: response.category || 'Uncategorized',
    priority: response.priority || 'Normal',
    intent: response.intent || 'Unknown'
  };
};

/**
 * Composes a full email based on recipient and purpose.
 */
const composeEmail = async (recipient, purpose, tone = 'professional') => {
  const systemPrompt = `You are an expert AI email copywriter.
Write an email to: ${recipient}.
Purpose of the email: ${purpose}.
Preferred Tone: ${tone}.

Respond ONLY in the following JSON format:
{
  "subject": "The generated email subject",
  "body": "The complete generated email body, properly formatted with line breaks (\\n)."
}`;

  const response = await callGroq(systemPrompt, `Compose the email to ${recipient} about ${truncateText(purpose, 5000)}`);
  
  return {
    subject: response.subject || 'Generated Email',
    body: response.body || 'Failed to generate email body.'
  };
};

/**
 * Extracts actionable tasks and deadlines from an email body.
 */
const extractTasks = async (emailBody) => {
  const systemPrompt = `You are an AI task extractor. Analyze the following email and extract actionable tasks, meetings, or deadlines.
If no tasks are found, return an empty array.

Respond ONLY in the following JSON format:
{
  "tasks": [
    { "title": "Brief task title", "description": "Short description or context" }
  ]
}`;

  const response = await callGroq(systemPrompt, truncateText(emailBody));
  return response.tasks || [];
};

module.exports = {
  generateReply,
  classifyEmail,
  composeEmail,
  extractTasks
};

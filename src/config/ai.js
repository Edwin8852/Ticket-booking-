const { GoogleGenAI } = require('@google/genai');

// Ensure GEMINI_API_KEY is defined in .env
const aiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || 'your_gemini_api_key',
});

module.exports = aiClient;

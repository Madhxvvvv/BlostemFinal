import { GoogleGenerativeAI } from '@google/generative-ai';

if (!process.env.GEMINI_API_KEY) {
  throw new Error('GEMINI_API_KEY missing from .env');
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Flash for cheap calls (query planner)
export const flashModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

// Flash for synthesis too — free tier is sufficient
export const proModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

/**
 * Simple wrapper — returns plain text response
 */
export async function generate(model, prompt) {
  const result = await model.generateContent(prompt);
  return result.response.text();
}
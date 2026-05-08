import 'dotenv/config';
import Groq from 'groq-sdk';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });
 // export const flashModel = client;
 export const flashModel = { model: 'llama-3.3-70b-versatile' };

export async function generate(prompt) {
  const res = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 4000,
  });
  return res.choices[0].message.content;
}
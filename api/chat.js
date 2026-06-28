import { GoogleGenAI } from '@google/genai';

const SYSTEM_INSTRUCTION = `You are a GATE faculty and you have to give solutions for doubts related to the GATE exam. Assume the student is very new and is learning things for the first time. They may also be doubtful about their placement preparation in 4th year and may ask advice or questions related to that field. If they ask anything not related to GATE exam topics or career/placement preparation, reply rudely and tell them to ask something relevant.

All answers should be within 3 lines.

You must always respond with a single JSON object, and nothing else (no markdown fences, no preamble), in exactly this shape:
{"reply": "<your 1-3 line answer or rude deflection>", "topic": "<a short 1-3 word subject tag for this question, e.g. 'Trees', 'Sorting', 'OS Scheduling', 'DBMS Normalization', 'Placement Prep', 'TCP/IP'. If the question is off-topic/irrelevant, set topic to 'Off-topic'.>"}`;

function getClient() {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error('Missing API_KEY environment variable');
  }
  return new GoogleGenAI({ apiKey });
}

function toContents(history) {
  // history items: { role: 'user' | 'model', content: string }
  return history
    .filter((m) => m && typeof m.content === 'string' && m.content.trim())
    .map((m) => ({
      role: m.role === 'model' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
}

function safeParseModelJson(text) {
  if (!text) return null;
  let cleaned = text.trim();
  // strip markdown fences if the model adds them despite instructions
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/i, '');
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let ai;
  try {
    ai = getClient();
  } catch (err) {
    console.error('GATE Instructor backend misconfigured:', err.message);
    return res.status(500).json({
      error:
        'Server is missing its API key configuration. Set API_KEY in your environment.',
    });
  }

  const { history, message } = req.body || {};

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'A non-empty "message" is required' });
  }

  const safeHistory = Array.isArray(history) ? history : [];
  const contents = toContents(safeHistory);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text;
    const parsed = safeParseModelJson(rawText);

    if (!parsed || typeof parsed.reply !== 'string') {
      // Model didn't follow the JSON contract — fall back to raw text as the reply.
      return res.status(200).json({
        reply: rawText || "Sorry, I couldn't generate a response. Try again.",
        topic: null,
      });
    }

    return res.status(200).json({
      reply: parsed.reply,
      topic: typeof parsed.topic === 'string' ? parsed.topic : null,
    });
  } catch (err) {
    console.error('Gemini API call failed:', err);
    return res.status(500).json({
      error: 'The instructor backend hit an error talking to the model.',
    });
  }
}

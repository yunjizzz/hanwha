const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Call Gemini with a system prompt and user prompt.
 * Returns the raw text response.
 */
async function callGemini(systemPrompt, userPrompt, options = {}) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
    generationConfig: {
      temperature: options.temperature ?? 0.3,
      maxOutputTokens: options.maxTokens ?? 16384,
    },
  });

  return result.response.text();
}

/**
 * Repair truncated JSON by finding the last complete value and closing brackets.
 */
function repairJSON(text) {
  let str = text.trim();

  const stack = [];
  let inString = false;
  let escape = false;
  let lastCompleteValueEnd = 0;

  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escape) { escape = false; continue; }
    if (ch === '\\' && inString) { escape = true; continue; }
    if (ch === '"') {
      inString = !inString;
      if (!inString) lastCompleteValueEnd = i;
      continue;
    }
    if (inString) continue;
    if (ch === '{' || ch === '[') stack.push(ch);
    else if (ch === '}' || ch === ']') {
      if (stack.length > 0) stack.pop();
      lastCompleteValueEnd = i;
    }
  }

  if (stack.length === 0) return str; // already balanced

  // Truncate to the last complete value boundary
  if (lastCompleteValueEnd > 0 && lastCompleteValueEnd < str.length - 1) {
    str = str.substring(0, lastCompleteValueEnd + 1);
  }

  // Remove any trailing comma
  str = str.replace(/,\s*$/, '');

  // Recount open brackets after truncation
  stack.length = 0;
  inString = false;
  escape = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (escape) { escape = false; continue; }
    if (ch === '\\' && inString) { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === '{' || ch === '[') stack.push(ch);
    else if (ch === '}' || ch === ']') {
      if (stack.length > 0) stack.pop();
    }
  }

  // Close remaining open brackets
  while (stack.length > 0) {
    const open = stack.pop();
    str += open === '{' ? '}' : ']';
  }

  return str;
}

/**
 * Call Gemini and parse the response as JSON.
 * Uses responseMimeType to force structured JSON output.
 */
async function callGeminiJSON(systemPrompt, userPrompt) {
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
      maxOutputTokens: 16384,
    },
  });

  const result = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    systemInstruction: { parts: [{ text: systemPrompt }] },
  });

  const text = result.response.text();

  // Try direct parse first
  try {
    return JSON.parse(text);
  } catch (_) {}

  // Try extracting from code block
  const codeBlockMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/);
  if (codeBlockMatch) {
    try {
      return JSON.parse(codeBlockMatch[1].trim());
    } catch (_) {}
  }

  // Try repairing truncated JSON
  try {
    const repaired = repairJSON(text);
    console.warn('[gemini] Repaired truncated JSON successfully');
    return JSON.parse(repaired);
  } catch (_) {}

  console.error('Failed to parse Gemini JSON. Raw (first 500 chars):', text.slice(0, 500));
  throw new Error('Gemini returned invalid JSON');
}

module.exports = { callGemini, callGeminiJSON };

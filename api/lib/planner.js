const fs = require('fs');
const path = require('path');
const { callGeminiJSON } = require('./gemini');

const systemPrompt = fs.readFileSync(
  path.join(__dirname, '../prompts/planner.txt'),
  'utf-8'
);

/**
 * Analyze a user question and create a query plan
 * that routes to the appropriate researchers.
 */
async function createQueryPlan(question) {
  const plan = await callGeminiJSON(systemPrompt, question);

  // Ensure required fields exist with defaults
  return {
    refuse: plan.refuse ?? false,
    refuse_reason: plan.refuse_reason ?? '',
    researchers: plan.researchers ?? [],
    sub_queries: plan.sub_queries ?? {},
    intent: plan.intent ?? '',
  };
}

module.exports = { createQueryPlan };

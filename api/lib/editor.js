const fs = require('fs');
const path = require('path');
const { callGeminiJSON } = require('./gemini');

const systemPrompt = fs.readFileSync(
  path.join(__dirname, '../prompts/editor.txt'),
  'utf-8'
);

/**
 * Synthesize multiple researcher results into a unified answer.
 */
async function synthesize(question, queryPlan, researcherResults) {
  const userPrompt = `## 원래 질문
${question}

## 쿼리 플랜
${JSON.stringify(queryPlan, null, 2)}

## 리서처 결과
${JSON.stringify(researcherResults, null, 2)}`;

  const result = await callGeminiJSON(systemPrompt, userPrompt);

  // Ensure required fields with defaults
  return {
    answer: result.answer ?? '답변을 생성할 수 없습니다.',
    chart: result.chart ?? { type: 'none', title: '', labels: [], datasets: [] },
    citations: result.citations ?? [],
    confidence: result.confidence ?? 'low',
  };
}

module.exports = { synthesize };

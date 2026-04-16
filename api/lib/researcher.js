const { callGeminiJSON } = require('./gemini');

/**
 * Format CSV data for inclusion in a prompt.
 * If the dataset has >100 rows, include column headers + first 50 rows + last 10 rows
 * to keep token usage reasonable.
 */
function formatCSVData(csvData, label) {
  if (!csvData || !Array.isArray(csvData) || csvData.length === 0) {
    return `[${label}]\n데이터 없음\n`;
  }

  const columns = Object.keys(csvData[0]);
  const totalRows = csvData.length;

  let output = `[${label}]\n`;
  output += `컬럼: ${columns.join(', ')}\n`;
  output += `총 행 수: ${totalRows}\n\n`;

  if (totalRows <= 100) {
    output += csvData.map((row) => JSON.stringify(row)).join('\n');
  } else {
    const head = csvData.slice(0, 50);
    const tail = csvData.slice(-10);

    output += '--- 처음 50행 ---\n';
    output += head.map((row) => JSON.stringify(row)).join('\n');
    output += `\n\n--- (${totalRows - 60}행 생략) ---\n\n`;
    output += '--- 마지막 10행 ---\n';
    output += tail.map((row) => JSON.stringify(row)).join('\n');
  }

  return output;
}

/**
 * Run a researcher agent.
 *
 * @param {string} name - Researcher identifier (for logging)
 * @param {string} subQuery - The sub-query assigned by the planner
 * @param {string} csvDataFormatted - Pre-formatted CSV data string
 * @param {string} systemPrompt - System prompt for the researcher
 * @returns {object} Researcher response JSON
 */
async function runResearcher(name, subQuery, csvDataFormatted, systemPrompt) {
  try {
    const userMessage = [
      `## 분석 요청`,
      `${subQuery}`,
      ``,
      `## 제공 데이터`,
      csvDataFormatted,
    ].join('\n');

    const result = await callGeminiJSON(systemPrompt, userMessage);
    return result;
  } catch (error) {
    console.error(`[${name}] 연구원 에러:`, error.message);
    return {
      status: 'error',
      summary: '에러 발생',
      details: error.message,
      key_metrics: [],
      relevant_rows: [],
      chart_suggestion: { type: 'none', reason: '에러로 인해 차트 생성 불가' },
    };
  }
}

module.exports = { runResearcher, formatCSVData };

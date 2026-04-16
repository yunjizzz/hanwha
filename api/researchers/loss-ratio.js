const fs = require('fs');
const path = require('path');
const { loadCSV } = require('../lib/csv-loader');
const { runResearcher, formatCSVData } = require('../lib/researcher');

const SYSTEM_PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'researcher.txt');

/**
 * Loss ratio researcher - analyzes insurer loss ratio time series data.
 * Dataset: 보험사별/기간별 손해율 시계열 데이터
 */
async function run(subQuery) {
  const systemPrompt = fs.readFileSync(SYSTEM_PROMPT_PATH, 'utf-8');

  const lossRatio = await loadCSV('loss_ratio_timeseries.csv');

  const csvFormatted = [
    '# 데이터셋 설명: 보험사별/기간별 손해율 시계열 데이터',
    '',
    formatCSVData(lossRatio, 'loss_ratio_timeseries'),
  ].join('\n');

  return runResearcher('loss_ratio_researcher', subQuery, csvFormatted, systemPrompt);
}

module.exports = { run };

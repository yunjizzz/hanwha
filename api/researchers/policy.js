const fs = require('fs');
const path = require('path');
const { loadMultipleCSV } = require('../lib/csv-loader');
const { runResearcher, formatCSVData } = require('../lib/researcher');

const SYSTEM_PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'researcher.txt');

/**
 * Policy researcher - analyzes customer profiles, policy headers, and coverage data.
 * Datasets: 고객 프로필(연령, 성별, 지역 등), 계약 정보, 보장 내역
 */
async function run(subQuery) {
  const systemPrompt = fs.readFileSync(SYSTEM_PROMPT_PATH, 'utf-8');

  const datasets = loadMultipleCSV([
    'customer_profiles.csv',
    'policy_headers.csv',
    'policy_coverages.csv',
  ]);

  const csvFormatted = [
    '# 데이터셋 설명: 고객 프로필(연령, 성별, 지역 등), 계약 정보, 보장 내역',
    '',
    formatCSVData(datasets.customer_profiles, 'customer_profiles - 고객 프로필'),
    '',
    formatCSVData(datasets.policy_headers, 'policy_headers - 계약 정보'),
    '',
    formatCSVData(datasets.policy_coverages, 'policy_coverages - 보장 내역'),
  ].join('\n');

  return runResearcher('policy_researcher', subQuery, csvFormatted, systemPrompt);
}

module.exports = { run };

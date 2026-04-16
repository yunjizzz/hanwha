const fs = require('fs');
const path = require('path');
const { loadCSV } = require('../lib/csv-loader');
const { runResearcher, formatCSVData } = require('../lib/researcher');

const SYSTEM_PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'researcher.txt');

/**
 * Product researcher - analyzes insurance product catalog data.
 * Dataset: 보험 상품 카탈로그 (상품명, 카테고리, 보험료, 보장내용 등)
 */
async function run(subQuery) {
  const systemPrompt = fs.readFileSync(SYSTEM_PROMPT_PATH, 'utf-8');

  const products = await loadCSV('products_catalog.csv');

  const csvFormatted = [
    '# 데이터셋 설명: 보험 상품 카탈로그 (상품명, 카테고리, 보험료, 보장내용 등)',
    '',
    formatCSVData(products, 'products_catalog'),
  ].join('\n');

  return runResearcher('product_researcher', subQuery, csvFormatted, systemPrompt);
}

module.exports = { run };

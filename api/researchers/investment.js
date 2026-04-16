const fs = require('fs');
const path = require('path');
const { loadMultipleCSV } = require('../lib/csv-loader');
const { runResearcher, formatCSVData } = require('../lib/researcher');

const SYSTEM_PROMPT_PATH = path.join(__dirname, '..', 'prompts', 'researcher.txt');

/**
 * Investment researcher - analyzes investment products and customer holdings.
 * Datasets: 투자 상품, 고객 보유 현황, NAV 시계열, 리스크 프로필, 시장 벤치마크, 거래 내역
 */
async function run(subQuery) {
  const systemPrompt = fs.readFileSync(SYSTEM_PROMPT_PATH, 'utf-8');

  const datasets = loadMultipleCSV([
    'investment_products.csv',
    'customer_holdings.csv',
    'nav_timeseries.csv',
    'risk_profiles.csv',
    'market_benchmarks.csv',
    'transactions.csv',
  ]);

  const csvFormatted = [
    '# 데이터셋 설명: 투자 상품, 고객 보유 현황, NAV 시계열, 리스크 프로필, 시장 벤치마크, 거래 내역',
    '',
    formatCSVData(datasets.investment_products, 'investment_products - 투자 상품'),
    '',
    formatCSVData(datasets.customer_holdings, 'customer_holdings - 고객 보유 현황'),
    '',
    formatCSVData(datasets.nav_timeseries, 'nav_timeseries - NAV 시계열'),
    '',
    formatCSVData(datasets.risk_profiles, 'risk_profiles - 리스크 프로필'),
    '',
    formatCSVData(datasets.market_benchmarks, 'market_benchmarks - 시장 벤치마크'),
    '',
    formatCSVData(datasets.transactions, 'transactions - 거래 내역'),
  ].join('\n');

  return runResearcher('investment_researcher', subQuery, csvFormatted, systemPrompt);
}

module.exports = { run };

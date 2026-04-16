const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

// In-memory cache for parsed CSV data
const cache = new Map();

/**
 * Load and parse a single CSV file from the /data directory.
 * Results are cached in memory.
 */
function loadCSV(filename) {
  if (cache.has(filename)) {
    return cache.get(filename);
  }

  const filePath = path.join(__dirname, '../../.data', filename);

  if (!fs.existsSync(filePath)) {
    throw new Error(`CSV file not found: ${filename}`);
  }

  const csvText = fs.readFileSync(filePath, 'utf-8');
  const result = Papa.parse(csvText, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping: true,
  });

  if (result.errors.length > 0) {
    console.warn(`CSV parse warnings for ${filename}:`, result.errors);
  }

  cache.set(filename, result.data);
  return result.data;
}

/**
 * Load multiple CSV files at once.
 * Returns an object keyed by filename (without extension).
 */
function loadMultipleCSV(filenames) {
  const datasets = {};
  for (const filename of filenames) {
    const key = filename.replace(/\.csv$/, '');
    datasets[key] = loadCSV(filename);
  }
  return datasets;
}

module.exports = { loadCSV, loadMultipleCSV };

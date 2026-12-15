const path = require('path');
const XLSX = require('xlsx');

const DEFAULT_EXCEL_PATH = path.resolve(process.cwd(), 'data', 'testData.xlsx');

/**
 * Normalizes a cell value to a string, converting null/undefined to empty string.
 * Preserves leading/trailing spaces when present in string cells.
 * @param {*} value
 * @returns {string}
 */
function normalizeCellValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value);
}

/**
 * Reads an Excel sheet into an array of row objects with all values converted to strings
 * and empty cells converted to ''.
 * @param {string} sheetName
 * @param {string} [filePath]
 * @returns {Array<Record<string, string>>}
 */
function readExcelSheet(sheetName, filePath = DEFAULT_EXCEL_PATH) {
  const workbook = XLSX.readFile(filePath);
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found in "${filePath}". Available sheets: ${workbook.SheetNames.join(', ')}`);
  }

  const rawRows = XLSX.utils.sheet_to_json(worksheet, {
    defval: '',
    raw: false
  });

  return rawRows.map((row) => {
    const normalized = {};
    for (const [key, val] of Object.entries(row)) {
      normalized[String(key)] = normalizeCellValue(val);
    }
    return normalized;
  });
}

/**
 * Finds a single row by testCaseId in a specific sheet or across all sheets if sheetName is omitted.
 * @param {string} testCaseId
 * @param {string} [sheetName]
 * @param {string} [filePath]
 * @returns {Record<string, string>}
 */
function getTestDataById(testCaseId, sheetName, filePath = DEFAULT_EXCEL_PATH) {
  const workbook = XLSX.readFile(filePath);
  const sheetsToSearch = sheetName ? [sheetName] : workbook.SheetNames;

  for (const name of sheetsToSearch) {
    const rows = readExcelSheet(name, filePath);
    const match = rows.find((row) => row.testCaseId === String(testCaseId));
    if (match) {
      return match;
    }
  }

  throw new Error(`Test case "${testCaseId}" not found in "${filePath}" (searched: ${sheetsToSearch.join(', ')})`);
}

module.exports = {
  readExcelSheet,
  getTestDataById
};

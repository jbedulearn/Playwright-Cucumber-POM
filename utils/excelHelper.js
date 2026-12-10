const XLSX = require('xlsx');

/**
 * Reads all rows from the given Excel sheet and returns them as an array of objects.
 * @param {string} filePath - Absolute or relative path to the .xlsx workbook
 * @param {string} [sheetName] - Sheet name to read (defaults to the first sheet)
 * @returns {Array<Record<string, any>>}
 */
function readExcelSheet(filePath, sheetName) {
  const workbook = XLSX.readFile(filePath);
  const targetSheet = sheetName || workbook.SheetNames[0];
  const worksheet = workbook.Sheets[targetSheet];

  if (!worksheet) {
    throw new Error(`Sheet "${targetSheet}" not found in "${filePath}"`);
  }

  return XLSX.utils.sheet_to_json(worksheet, { defval: '' });
}

/**
 * Fetches a single test data row from an Excel sheet by matching its testCaseId column.
 * @param {string} filePath - Path to the .xlsx workbook
 * @param {string} sheetName - Sheet name inside the workbook
 * @param {string} testCaseId - Value in the testCaseId column
 * @returns {Record<string, string>}
 */
function getTestDataById(filePath, sheetName, testCaseId) {
  const rows = readExcelSheet(filePath, sheetName);
  const matchedRow = rows.find((row) => String(row.testCaseId).trim() === testCaseId);

  if (!matchedRow) {
    throw new Error(`Test data row with testCaseId "${testCaseId}" not found in sheet "${sheetName}"`);
  }

  // Convert all cell values to trimmed strings so numeric fields (e.g. mobile) fill cleanly
  const normalized = {};
  for (const [key, value] of Object.entries(matchedRow)) {
    normalized[key] = value === null || value === undefined ? '' : String(value);
  }
  return normalized;
}

module.exports = {
  readExcelSheet,
  getTestDataById
};

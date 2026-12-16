const path = require('path');
const XLSX = require('xlsx');

/**
 * Resolves the Excel workbook path supplied by the feature file / caller (or EXCEL_PATH env var).
 * No file path is hardcoded in this utility so production path changes require no code edits.
 * @param {string} filePath
 * @returns {string}
 */
function resolveExcelPath(filePath) {
  const target = filePath || process.env.EXCEL_PATH;
  if (!target) {
    throw new Error(
      'Excel file path is required. Provide the Excel path from the .feature file (or EXCEL_PATH env var).'
    );
  }
  return path.isAbsolute(target) ? target : path.resolve(process.cwd(), target);
}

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
 * @param {string} filePath
 * @returns {Array<Record<string, string>>}
 */
function readExcelSheet(sheetName, filePath) {
  const resolvedPath = resolveExcelPath(filePath);
  const workbook = XLSX.readFile(resolvedPath);
  const worksheet = workbook.Sheets[sheetName];
  if (!worksheet) {
    throw new Error(`Sheet "${sheetName}" not found in "${resolvedPath}". Available sheets: ${workbook.SheetNames.join(', ')}`);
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
function getTestDataById(testCaseId, sheetName, filePath) {
  const resolvedPath = resolveExcelPath(filePath);
  const workbook = XLSX.readFile(resolvedPath);
  const sheetsToSearch = sheetName ? [sheetName] : workbook.SheetNames;

  for (const name of sheetsToSearch) {
    const rows = readExcelSheet(name, resolvedPath);
    const match = rows.find((row) => row.testCaseId === String(testCaseId));
    if (match) {
      return match;
    }
  }

  throw new Error(`Test case "${testCaseId}" not found in "${resolvedPath}" (searched: ${sheetsToSearch.join(', ')})`);
}

module.exports = {
  resolveExcelPath,
  readExcelSheet,
  getTestDataById
};

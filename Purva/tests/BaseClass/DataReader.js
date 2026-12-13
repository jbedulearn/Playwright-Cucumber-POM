const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

/**
 * DataReader.js
 * Simple helper to read dynamic test data from JSON and Excel (.xlsx) files.
 */
class DataReader {
  // Read test data array from a JSON file inside tests/TestData/
  static readJsonData(fileName) {
    const filePath = path.join(__dirname, '../TestData', fileName);
    const rawData = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(rawData);
  }

  // Read test data rows from an Excel (.xlsx) file inside tests/TestData/
  static readExcelData(fileName, sheetName) {
    const filePath = path.join(__dirname, '../TestData', fileName);
    const workbook = XLSX.readFile(filePath);
    const targetSheet = sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[targetSheet];
    return XLSX.utils.sheet_to_json(worksheet);
  }
}

module.exports = DataReader;

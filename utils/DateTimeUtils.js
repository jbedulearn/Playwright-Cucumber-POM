// Windows-compatible ASCII separators for date (DD-MM-YY) and 24-hour time (HH.MM.SS)
const DATE_SEPARATOR = '-';
const TIME_SEPARATOR = '.';

/**
 * Formats a Date object as DD-MM-YY.
 * @param {Date} [date]
 * @returns {string}
 */
function formatDateFolder(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = String(date.getFullYear()).slice(-2);
  return `${day}${DATE_SEPARATOR}${month}${DATE_SEPARATOR}${year}`;
}

/**
 * Formats a Date object as 24-hour HH.MM.SS.
 * @param {Date} [date]
 * @returns {string}
 */
function formatTimePart(date = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getHours())}${TIME_SEPARATOR}${pad(date.getMinutes())}${TIME_SEPARATOR}${pad(date.getSeconds())}`;
}

module.exports = {
  formatDateFolder,
  formatTimePart
};

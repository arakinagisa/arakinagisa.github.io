import {responseSheets} from './responses.js?v=62';
import {zip} from './zip.js?v=1';

export function japanTime(ms) {
  return new Date(ms + 9 * 3600000).toISOString().slice(0,19).replace('T',' ').replaceAll('-','/');
}

// Quoting alone doesn't stop spreadsheet formula evaluation. Account for
// leading spaces, control/format characters and full-width operators.
function field(value) {
  if (value == null || value === '') return '';
  if (typeof value === 'number') return String(value);
  let text = String(value);
  if (/^[\s\p{Cc}\p{Cf}]*[=+\-@＝＋－＠]/u.test(text)) text = "'" + text;
  return /[",\r\n]|^\s|\s$/u.test(text) ? '"' + text.replaceAll('"','""') + '"' : text;
}

export function csvText({columns, rows}) {
  return '\uFEFF' + [columns,...rows].map(row => {
    if (row.length !== columns.length) throw new Error('CSV column mismatch');
    return row.map(field).join(',');
  }).join('\r\n') + '\r\n';
}

export function exportFile(rooms, filename) {
  const sheets = responseSheets(rooms, japanTime);
  if (!sheets.some(sheet=>sheet.rows.length)) throw new Error('Empty export');
  if (filename) {
    const sheet = sheets.find(item => item.name + '.csv' === filename);
    if (!sheet) throw new Error('Unknown CSV');
    return {filename,blob:new Blob([csvText(sheet)],{type:'text/csv;charset=utf-8'})};
  }
  const files = sheets.map(sheet => [sheet.name + '.csv',csvText(sheet)]);
  return {filename:'全回答.zip',blob:zip(files)};
}

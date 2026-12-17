import {responseSheets} from './responses.js?v=60';
import {zip} from './zip.js?v=1';

export const groups = {main:'本実験', test:'テスト'};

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

// The database has no test flag. Never classify by gender, ID or epoch alone.
function keyOf({id,ui,role,epoch,date}) {
  return [id,ui,role,epoch,date].join(':');
}

export function records(rooms) {
  return rooms.flatMap(room => room.rows.map(row => ({
    interviewAt:row.answers.interview_at ?? null, key:keyOf(row), id:row.id, ui:row.ui, epoch:row.epoch, time:japanTime(row.date)
  })));
}

export function sameRecords(previous, current) {
  return previous.length === current.length &&
    previous.every((row,i) => row.key === current[i].key && row.interviewAt === current[i].interviewAt);
}

export function exportFile(rooms, selection, group, filename) {
  if (!Object.hasOwn(groups,group)) throw new Error('Invalid group');
  let count = 0;
  const selected = rooms.map(room => {
    const rows = room.rows.filter(row => {
      const value = selection.get(keyOf(row));
      if (!Object.hasOwn(groups,value)) throw new Error('Unclassified response');
      return value === group;
    });
    count += rows.length;
    return {...room,rows};
  });
  if (!count) throw new Error('Empty group');
  const sheets = responseSheets(selected, japanTime);
  if (filename) {
    const sheet = sheets.find(item => item.name + '.csv' === filename);
    if (!sheet) throw new Error('Unknown CSV');
    return {filename,blob:new Blob([csvText(sheet)],{type:'text/csv;charset=utf-8'})};
  }
  const files = sheets.map(sheet => [sheet.name + '.csv',csvText(sheet)]);
  return {filename:'質問票_' + groups[group] + '.zip',blob:zip(files)};
}

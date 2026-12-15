import {formFor, surveyVersion, unpackRow} from './forms.js?v=41';

export const participants = Array.from({length: 10}, (_,i) => 'P' + String(i+1).padStart(2,'0'));
export const uis = [1, 2, 3];
const roles = { male: '男性', female: '女性' };
const layouts = [
  [1, null, 'UI①_男女共通'], [2, 'female', 'UI②_女性'],
  [2, 'male', 'UI②_男性'], [3, null, 'UI③_男女共通']
];

export const csvNames = layouts.map(([, , name]) => name + '.csv');

function timestamp(raw) {
  const ms = typeof raw === 'number' ? raw : Date.parse(raw);
  if (!Number.isFinite(new Date(ms).getTime())) throw new Error('Invalid submission time');
  return ms;
}

function excelDate(ms) {
  return 25569 + (ms + 9 * 3600000) / 86400000;
}

function readRoom(data, id, ui) {
  if (!Array.isArray(data)) throw new Error('No response');
  const rows = [];
  for (const raw of data) {
    if (!raw || !Object.hasOwn(raw,'Q10')) throw new Error('Missing questionnaire data');
    const row = unpackRow(raw,ui);
    // Earlier versions reuse numbers for different questions and comments.
    if (row.version !== surveyVersion) continue;
    const role = String(row.participant_gender).toLowerCase();
    const epoch = Number(row.epoch);
    if (String(row.participant_id).toUpperCase() !== id || !Object.hasOwn(roles,role) ||
        row.epoch == null || row.epoch === '' || !Number.isInteger(epoch) || epoch < 0 ||
        !Array.from({length:9},(_,i)=>raw['Q'+(i+1)]).every(v=>/^[1-5]$/.test(v)))
      throw new Error('Invalid questionnaire');
    rows.push({id, ui, role, epoch, date: timestamp(row.submitted_at), answers: row});
  }
  return {id, ui, rows: rows.sort((a,b)=>a.epoch-b.epoch || a.date-b.date), older: data.length-rows.length};
}

// Read the existing researcher-only RPC with bounded concurrency. Never infer
// an empty room from a failed request or download an incomplete snapshot.
export async function loadResponses(db, signal) {
  const rooms = participants.flatMap(id=>uis.map(ui=>({id,ui})));
  const queue = [...rooms];
  async function worker() {
    while (queue.length && !signal.aborted) {
      const room = queue.shift();
      const {id,ui} = room;
      const timeout = new AbortController();
      const cancel = () => timeout.abort();
      signal.addEventListener('abort',cancel,{once:true});
      const timer = setTimeout(cancel,15000);
      try {
        const request = db.rpc('exp_suite_questionnaire_export',{p_room:'ui'+ui+'-'+id.toLowerCase()});
        const {data,error} = await request.abortSignal(timeout.signal);
        if (error) throw error;
        Object.assign(room,readRoom(data,id,ui));
      } catch {
        room.failed = true;
      } finally {
        clearTimeout(timer);
        signal.removeEventListener('abort',cancel);
      }
    }
  }
  await Promise.all(Array.from({length:4},worker));
  if (signal.aborted) throw new Error('Cancelled');
  return rooms;
}

export function summary(rooms) {
  return rooms.map(({id,ui,rows,older})=>({id,ui,count:rows?.length ?? null,older:older || 0}));
}

export function responseSheets(rooms, formatDate=excelDate) {
  if (rooms.length !== participants.length * uis.length || rooms.some(r=>!r.rows))
    throw new Error('Incomplete export');
  return layouts.map(([ui,role,name])=>{
    const {ratings,comments} = formFor(ui,role);
    const questions = [...ratings,...comments].map(([tag],i)=>'Q'+(i+1)+'_'+tag);
    const columns = ['参加者ID','参加者区分',...questions,'回答日時（日本時間）','質問票の版','実施回'];
    const widths = [15,16,...ratings.map(()=>22),...comments.map(()=>46),26,16,13];
    const rows = rooms.filter(room=>room.ui===ui).flatMap(room=>room.rows)
      .filter(row=>!role || row.role===role)
      .map(({id,role,answers,date,epoch})=>[
        id, roles[role], ...questions.map((_,i)=>answers['Q'+(i+1)]),
        formatDate(date), answers.version, epoch
      ]);
    return {name,columns,widths,rows,ratingCount:ratings.length};
  });
}

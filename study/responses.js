import {formFor, previousForm, overallFirstVersion, previousVersion, legacyForm, surveyVersion, legacyVersion, unpackRow} from './forms.js?v=61';
import {methods, interviewMethod} from './interview.js?v=61';

export const participants = Array.from({length: 10}, (_,i) => 'P' + String(i+1).padStart(2,'0'));
export const uis = [1, 2, 3];
const roles = { male: '男性', female: '女性' };
const layouts = [
  [1, null, 'UI①_男女共通'], [2, 'female', 'UI②_女性'],
  [2, 'male', 'UI②_男性'], [3, null, 'UI③_男女共通']
];

const interviewName = 'インタビュー_男女共通';
export const legacyNames = layouts.map(([, , name]) => name + '.csv');
export const csvNames = [...legacyNames,interviewName+'.csv'];
const actor = {participant:'参加者',researcher:'研究者'};

function timestamp(raw) {
  const ms = typeof raw === 'number' ? raw : Date.parse(raw);
  if (!Number.isFinite(new Date(ms).getTime())) throw new Error('Invalid submission time');
  return ms;
}

function excelDate(ms) {
  return 25569 + (ms + 9 * 3600000) / 86400000;
}

function readRoom(data, id, ui, version) {
  if (!Array.isArray(data)) throw new Error('No response');
  const rows = [];
  for (const raw of data) {
    if (!raw || !Object.hasOwn(raw,'Q10')) throw new Error('Missing questionnaire data');
    const row = unpackRow(raw,ui);
    // Earlier versions reuse numbers for different questions and comments.
    if (row.version !== version) continue;
    const role = String(row.participant_gender).toLowerCase();
    const epoch = Number(row.epoch);
    if (String(row.participant_id).toUpperCase() !== id || !Object.hasOwn(roles,role) ||
        row.epoch == null || row.epoch === '' || !Number.isInteger(epoch) || epoch < 0 ||
        !Array.from({length:9},(_,i)=>raw['Q'+(i+1)]).every(v=>/^[1-5]$/.test(v)))
      throw new Error('Invalid questionnaire');
    if (ui===3 && version!==legacyVersion) {
      if (![60,120].includes(row.date_minutes) || !Object.hasOwn(actor,row.selected_by))
        throw new Error('Missing duration or sender');
      if (row.interview_at != null) {
        const texts = row.interview_answers;
        const m = row.interview_method;
        timestamp(row.interview_at);
        if (!Array.isArray(texts) || texts.length!==4 || !texts.every(t=>typeof t==='string') ||
            (version===surveyVersion ? m!==null :
              m!==null && (!Object.hasOwn(methods,m) || interviewMethod(m==='oral'||m==='both',m==='skip',texts)!==m)))
          throw new Error('Incomplete interview');
      }
    }
    rows.push({id, ui, role, epoch, date: timestamp(row.submitted_at), answers: row});
  }
  return {id, ui, rows: rows.sort((a,b)=>a.epoch-b.epoch || a.date-b.date), older: data.length-rows.length};
}

// Read the existing researcher-only RPC with bounded concurrency. Never infer
// an empty room from a failed request or download an incomplete snapshot.
export async function loadResponses(db, signal, version=surveyVersion) {
  const rooms = participants.flatMap(id=>uis.map(ui=>({id,ui,version})));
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
        Object.assign(room,readRoom(data,id,ui,version));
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
  return rooms.map(({id,ui,rows,older})=>({id,ui,count:rows?.length ?? null,older:older || 0,
    interviews:ui===3 ? (rows?.filter(r=>r.answers.interview_at!=null).length ?? null) : undefined}));
}

export function responseSheets(rooms, formatDate=excelDate) {
  if (rooms.length !== participants.length * uis.length || rooms.some(r=>!r.rows))
    throw new Error('Incomplete export');
  const legacy = rooms[0].version===legacyVersion;
  const previous = rooms[0].version===previousVersion;
  const getForm = legacy ? legacyForm : previous ? previousForm : formFor;
  const sheets = layouts.map(([ui,role,name])=>{
    const {ratings,comments} = getForm(ui,role);
    const dateFields = !legacy && ui===3;
    const questions = [...ratings,...comments].map(([tag],i)=>'Q'+(i+1)+'_'+tag);
    const columns = ['参加者ID','参加者区分',...(dateFields ? ['滞在時間（分）','時間選択者'] : []),...questions,'回答日時（日本時間）','質問票の版','実施回'];
    const widths = [15,16,...(dateFields ? [17,15] : []),...ratings.map(()=>22),...comments.map(()=>46),26,16,13];
    const rows = rooms.filter(room=>room.ui===ui).flatMap(room=>room.rows)
      .filter(row=>!role || row.role===role)
      .map(({id,role,answers,date,epoch})=>[
        id, roles[role], ...(dateFields ? [answers.date_minutes,actor[answers.selected_by]] : []), ...questions.map((_,i)=>answers['Q'+(i+1)]),
        formatDate(date), answers.version, epoch
      ]);
    return {name,columns,widths,rows,ratingCount:ratings.length};
  });
  if (!legacy) {
    const version = rooms[0].version;
    const includeMethod = version!==surveyVersion;
    const prompts = version===overallFirstVersion
      ? ['Q1_全体コメント','Q2_UI①補足','Q3_UI②補足','Q4_UI③補足']
      : previous
        ? ['Q1_リアルタイムチャット','Q2_会う意思に応じた誘いの制限','Q3_Quick初デート','Q4_全体コメント']
        : ['Q1_リアルタイムチャット補足','Q2_会う意思に応じた誘いの制限補足','Q3_Quick初デート補足','Q4_全体コメント'];
    const rows = rooms.filter(r=>r.ui===3).flatMap(r=>r.rows)
      .filter(r=>r.answers.interview_at!=null)
      .map(({id,role,answers:a,epoch})=>[id,roles[role],...(includeMethod?[methods[a.interview_method] ?? '']:[]),
        ...a.interview_answers,formatDate(timestamp(a.interview_at)),a.version,epoch]);
    sheets.push({name:interviewName,columns:['参加者ID','参加者区分',...(includeMethod?['回答方法']:[]),
      ...prompts,'回答日時（日本時間）','インタビューの版','実施回'],rows,
      widths:[15,16,...(includeMethod?[18]:[]),46,46,46,46,26,16,13],ratingCount:0});
  }
  return sheets;
}

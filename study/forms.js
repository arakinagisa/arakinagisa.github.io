export const scale = ['全くそう思わない','あまりそう思わない','どちらともいえない','ややそう思う','非常にそう思う'];

// Tags are for analysis only. Only the prompts are shown to participants.
const reassurance = ['安心感（共通）', '通常のマッチングアプリと比べて、この機能があることで、初デート前の安心感が高まると感じましたか？'];
const intention = ['利用意向（共通）', '実際のマッチングアプリにこの機能があれば、利用したいと思いますか？'];
const meeting = ['出会い促進（共通）', 'この機能があることで、実際に相手と会う可能性が高まると思いますか？'];
const comment = ['自由記述', 'この機能の良かった点、気になった点、回答の理由などがあれば、自由にご記入ください。（任意）'];
export const feedbackPrompts = [
  'メッセージの入力途中の文字がお互いに見える機能について、どのように感じましたか？',
  'お互いの会う意思に応じて、デートのお誘いが制限・解除される機能について、どのように感じましたか？',
  '初デートの時間をあらかじめ1時間または2時間に設定し、終了時刻に双方へ通知が届く機能について、どのように感じましたか？'
];
export const overallPrompt = '今回体験した3つの機能を通して感じたことや、改善してほしい点、追加してほしい機能などがありましたら、お聞かせください。';
const overall = ['全体コメント', '3つの機能を通して感じたことや、その他ご意見があれば、自由にご記入ください。（任意）'];

const ui1 = [
  ['相手への理解', '通常のチャットと比べて、相手ならではの特徴や印象を把握しやすいと感じましたか？'],
  ['相手への関心', '通常のチャットと比べて、相手への関心が高まると感じましたか？'],
  reassurance,
  ['入力共有への抵抗感', '自分のメッセージの入力過程を相手に見られることに抵抗を感じましたか？'],
  intention,
  ['入力過程の可視化による安心感', '相手のメッセージの入力過程が見えることで、相手に対する安心感が高まると感じましたか？'],
  meeting
];
const ui2 = {
  female: [
    ['誘われる不安の軽減', '自分が会いたいと思う前にデートに誘われる心配が減ると感じましたか？'],
    ['自分のペースの維持', '自分のペースで相手を知ることができると感じましたか？'],
    reassurance,
    ['会うことへのプレッシャー', '「会ってみてもいいかも」をONにすることで、実際に会わなければならないというプレッシャーを感じますか？'],
    intention, meeting
  ],
  male: [
    ['誘うタイミングの判断', '相手をデートに誘うタイミングを判断しやすくなると感じましたか？'],
    ['デートへの誘いやすさ', '双方の会う意思が一致してから誘えることで、デートに誘いやすくなると感じましたか？'],
    ['誘いの制限への不便さ', '自分が誘いたいタイミングで誘えないことに不便さを感じましたか？'],
    reassurance, intention, meeting
  ]
};
const ui3 = [
  ['デートの予測可能性', '滞在時間が事前に明確になることで、初デートの見通しが立ちやすくなると感じましたか？'],
  ['事前合意による安心感', '滞在時間について双方が事前に合意することで、安心して初デートに向かえると感じましたか？'],
  ['終了通知による安心感', '合意した終了時刻に双方へ同時に通知が届く機能があることで、初デート前の安心感が高まると思いますか？'],
  reassurance,
  ['短時間デートへの抵抗感', '初デートの滞在時間を1〜2時間に設定することに抵抗を感じましたか？'],
  ['終了通知への抵抗感', '終了時刻に通知が届くことに抵抗を感じましたか？'],
  intention, meeting
];

export function legacyForm(ui, role) {
  const ratings = ui === 1 ? ui1 : ui === 3 ? ui3 : ui === 2 ? ui2[role] : null;
  if (!Array.isArray(ratings)) throw new Error('Unknown questionnaire');
  return { ratings, comments: ui === 3 ? [comment, overall] : [comment] };
}

export const surveyVersion = 'v6.1';
export const overallFirstVersion = 'v6.0';
export const previousVersion = 'v5.0';
export const legacyVersion = 'v4.1';
const marker = 'study-' + surveyVersion + ':';
const overallFirstMarker = 'study-' + overallFirstVersion + ':';
const previousMarker = 'study-' + previousVersion + ':';
export const titles = ['リアルタイムチャット','会う意思に応じた誘いの制限','Quick初デート'];
export function previousForm(ui, role) {
  const {ratings} = legacyForm(ui, role);
  return {ratings: ui === 3 ? ratings.filter((_,i)=>i!==2) : ratings, comments: []};
}

export function formFor(ui, role) {
  return {ratings:previousForm(ui,role).ratings,comments:[['自由記述',feedbackPrompts[ui-1]]]};
}

export function packSubmission(ui, ratings, text) {
  if (typeof text!=='string' || text.length>4000) throw new RangeError('Invalid feedback');
  return {p_answers:packPrevious(ui,ratings).p_answers, p_text:text.trim() ? text : ''};
}

export function packPrevious(ui, ratings) {
  if (ratings.length !== formFor(ui, 'male').ratings.length)
    throw new RangeError('Incorrect answer count');
  return {p_answers:packRatings(ratings), p_comment:previousMarker};
}

// Preserve the public v4 API for clients that still have the old UI bundle cached.
export function questions(ui, role = 'male') {
  const prompts = legacyForm(ui, role).ratings.map(([, prompt]) => prompt);
  if (ui === 1) return prompts.slice(0, 5);
  if (ui === 2) return prompts;
  prompts[2] = '合意した終了時刻に双方へ同時に通知が届くことを事前に知っていると、安心感が高まると感じましたか？';
  prompts[4] = '1〜2時間の短時間デートを提案されることに抵抗を感じましたか？';
  return prompts.slice(0, 7);
}
export function packComment(text) { return 'study-v4:' + text; }

const frequency = ['よくあった','ときどきあった','あまりなかった','なかった'];
export const pre = [
  ['性別を教えてください。',['男性','女性']],
  ['年齢を教えてください。',null],
  ['現在、マッチングアプリを利用していますか？',['現在利用している','過去に利用していた']],
  ['マッチングアプリで知り合った相手と実際に会ったことはありますか？',['ある','ない']],
  ['複数の相手と同時並行でメッセージをやり取りすることはありましたか？',frequency],
  ['相手と会いたいと思うタイミングが一致せず、困ったことはありますか？',frequency],
  ['マッチングアプリで知り合った相手と、夜の食事を伴う初デートをしたことはありますか？',['ある','ない']]
];

// The existing RPC accepts exactly nine integers from 1 through 5.
// 6^8 fits in 5^9. Blank is digit 0, distinct from a rating of 1.
export function packRatings(values) {
  if (values.length > 8) throw new RangeError('Too many ratings');
  let value = values.reduce((total, rating) => {
    const digit = Number(rating ?? 0);
    if (!Number.isInteger(digit) || digit < 0 || digit > 5) throw new RangeError('Invalid rating');
    return total * 6 + digit;
  }, 0);
  return Array.from({length:9}, () => {
    const digit = value % 5;
    value = Math.floor(value / 5);
    return digit + 1;
  });
}

const prefix = 'study-' + legacyVersion + ':';
const counts = { 1: 7, 2: 6, 3: 8 };
// The existing RPC has one 4000-character comment field. For UI3 use a
// four-digit UTF-16 length for Q9, then Q9 and Q10, so line breaks, delimiters
// and emoji round-trip unchanged. The last dot protects trailing whitespace.
export function commentLimit(ui) {
  const available = 4000 - prefix.length - 1;
  return ui === 3 ? Math.floor((available - 4) / 2) : available;
}
export function packLegacy(ui, ratings, comments) {
  if (ratings.length !== counts[ui] || comments.length !== (ui === 3 ? 2 : 1))
    throw new RangeError('Incorrect answer count');
  if (comments.some(text => typeof text !== 'string' || text.length > commentLimit(ui)))
    throw new RangeError('Invalid comment');
  const length = ui === 3 ? String(comments[0].length).padStart(4, '0') : '';
  return { p_answers: packRatings(ratings), p_comment: prefix + length + comments.join('') + '.' };
}

export function unpackRow(row, ui) {
  const text = String(row.Q10 ?? '');
  const tag = [marker, overallFirstMarker, previousMarker, prefix, 'study-v4:', 'study-v3:', 'study-v2:'].find(p => text.startsWith(p));
  if (!tag) return {...row,version:'v1'};
  const withFeedback = tag === marker || tag === overallFirstMarker;
  const current = withFeedback || tag === previousMarker;
  const count = current ? formFor(ui,'male').ratings.length : tag === prefix ? counts[ui] : tag === 'study-v2:' ? (ui === 3 ? 6 : 5) : ui + 4;
  let value = 0;
  for(let i=9;i>=1;i--) value = value * 5 + Number(row['Q'+i]) - 1;
  const result = {...row,version:tag.slice(6,-1)};
  for(let i=1;i<=10;i++) delete result['Q'+i];
  for(let i=count;i>=1;i--) {
    result['Q'+i] = value % 6 || null;
    value = Math.floor(value/6);
  }
  if (current) {
    if (value !== 0 || text !== tag) throw new Error('Invalid response');
    if (withFeedback) {
      if (typeof row.survey_text !== 'string') throw new Error('Missing feedback');
      result['Q'+(count+1)] = row.survey_text;
    }
    return result;
  }
  if (tag !== prefix) {
    result['Q'+(count+1)] = text.slice(tag.length);
    return result;
  }
  if (!text.endsWith('.') || value !== 0) throw new Error('Incomplete questionnaire');
  const body = text.slice(tag.length, -1);
  if (ui === 3) {
    const end = 4 + Number(body.slice(0, 4));
    if (!/^\d{4}/.test(body) || end > body.length) throw new Error('Invalid comment length');
    result.Q9 = body.slice(4, end);
    result.Q10 = body.slice(end);
  } else {
    result['Q'+(count+1)] = body;
  }
  return result;
}

export const scale = ['全くそう思わない','あまりそう思わない','どちらともいえない','ややそう思う','非常にそう思う'];

// Tags are for analysis only. Only the prompts are shown to participants.
const reassurance = ['安心感（共通）', '通常のマッチングアプリと比べて、この機能があることで、初デート前の安心感が高まると感じましたか？'];
const intention = ['利用意向（共通）', '実際のマッチングアプリにこの機能があれば、利用したいと思いますか？'];
const meeting = ['出会い促進（共通）', 'この機能があることで、実際に相手と会う可能性が高まると思いますか？'];
export const feedbackPrompts = [
  'メッセージの入力途中の文字がお互いに見える機能について、どのように感じましたか？',
  'お互いの会う意思に応じて、デートのお誘いが制限・解除される機能について、どのように感じましたか？',
  '初デートの時間をあらかじめ1時間または2時間に設定し、終了時刻に双方へ通知が届く機能について、どのように感じましたか？'
];
export const overallPrompt = '今回体験した3つの機能を通して感じたことや、改善してほしい点、追加してほしい機能などがありましたら、お聞かせください。';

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
  reassurance,
  ['短時間デートへの抵抗感', '初デートの滞在時間を1〜2時間に設定することに抵抗を感じましたか？'],
  ['終了通知への抵抗感', '終了時刻に通知が届くことに抵抗を感じましたか？'],
  intention, meeting
];

export const surveyVersion = 'v6.1';
const marker = 'study-' + surveyVersion + ':';
export const titles = ['リアルタイムチャット','会う意思に応じた誘いの制限','Quick初デート'];

export function formFor(ui, role) {
  const ratings = ui === 1 ? ui1 : ui === 3 ? ui3 : ui === 2 ? ui2[role] : null;
  if (!Array.isArray(ratings)) throw new Error('Unknown questionnaire');
  return {ratings,comments:[['自由記述',feedbackPrompts[ui-1]]]};
}

export function packSubmission(ui, ratings, text) {
  if (ratings.length !== formFor(ui,'male').ratings.length)
    throw new RangeError('Incorrect answer count');
  if (typeof text!=='string' || text.length>4000) throw new RangeError('Invalid feedback');
  return {p_answers:packRatings(ratings), p_text:text.trim() ? text : ''};
}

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

// Only decode the current layout. The same question numbers had other meanings in earlier forms.
export function unpackRow(row, ui) {
  if (row.Q10 !== marker) return null;
  const count = formFor(ui,'male').ratings.length;
  let value = 0;
  for (let i=9;i>=1;i--) {
    const digit = row['Q'+i];
    if (!/^[1-5]$/.test(digit)) throw new Error('Invalid rating');
    value = value * 5 + Number(digit) - 1;
  }
  const result = {...row,version:surveyVersion};
  for (let i=1;i<=10;i++) delete result['Q'+i];
  for (let i=count;i>=1;i--) {
    result['Q'+i] = value % 6 || null;
    value = Math.floor(value/6);
  }
  if (value !== 0 || typeof row.survey_text !== 'string') throw new Error('Invalid response');
  result['Q'+(count+1)] = row.survey_text;
  return result;
}

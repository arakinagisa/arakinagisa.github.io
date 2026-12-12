export const scale = ['全くそう思わない','あまりそう思わない','どちらともいえない','ややそう思う','非常にそう思う'];
const intention = '実際のマッチングアプリにこの機能があれば、利用したいと思いますか？';
const reassurance = '通常のチャットと比べて、安心して相手とコミュニケーションを取れると思いますか？';
export function questions(ui, role) {
  if (ui === 1) return [
    '通常のチャットと比べて、相手ならではの特徴や印象を把握しやすいと感じましたか？',
    '通常のチャットと比べて、相手への関心が高まると感じましたか？',
    '通常のチャットと比べて、安心して相手とコミュニケーションを取れると感じましたか？',
    '自分のメッセージの入力過程を相手に見られることに抵抗を感じましたか？', intention];
  if (ui === 2) return [...(role === 'female' ? [
    '自分が会いたいと思う前にデートに誘われる心配が減ると感じましたか？',
    '自分のペースで相手を知ることができると感じましたか？',
    reassurance,
    '「会ってみてもいいかも」をONにすることで、実際に会わなければならないというプレッシャーを感じますか？'
  ] : [
    '相手をデートに誘うタイミングを判断しやすくなると感じましたか？',
    '双方の会う意思が一致してから誘えることで、デートに誘いやすくなると感じましたか？',
    '自分が誘いたいタイミングで誘えないことに不便さを感じましたか？',
    reassurance
  ]), intention,
    'この機能があることで、実際に相手と会う可能性が高まると思いますか？'];
  return [
    '滞在時間が事前に明確になることで、初デートの見通しが立ちやすくなると感じましたか？',
    '滞在時間について双方が事前に合意することで、安心して初デートに向かえると感じましたか？',
    '合意した終了時刻に双方へ同時に通知が届くことを事前に知っていると、安心感が高まると感じましたか？',
    '通常のマッチングアプリと比べて、この機能があることで、より安心して初デートに向かえると思いますか？',
    '1〜2時間の短時間デートを提案されることに抵抗を感じましたか？',
    '終了時刻に通知が届くことに抵抗を感じましたか？', intention];
}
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
// Seven base-6 digits (blank or 1–5) fit in nine base-5 digits.
const version = 'study-v3:';
export function packRatings(values) {
  let value = values.reduce((total, rating) => total * 6 + Number(rating || 0), 0);
  return Array.from({length:9}, () => {
    const digit = value % 5;
    value = Math.floor(value / 5);
    return digit + 1;
  });
}
export function packComment(text) { return version + text; }
export function unpackRow(row, ui) {
  const comment = String(row.Q10 ?? '');
  const prefix = [version, 'study-v2:'].find(tag => comment.startsWith(tag));
  if (!prefix) return {...row,version:'v1'};
  const current = prefix === version;
  const count = current ? questions(ui).length : (ui === 3 ? 6 : 5);
  let value = 0;
  for(let i=9;i>=1;i--) value = value * 5 + Number(row['Q'+i]) - 1;
  const result = {...row,version:current ? 'v3' : 'v2'};
  for(let i=1;i<=10;i++) delete result['Q'+i];
  for(let i=count;i>=1;i--) {
    result['Q'+i] = value % 6 || null;
    value = Math.floor(value/6);
  }
  result['Q'+(count+1)] = comment.slice(prefix.length);
  return result;
}

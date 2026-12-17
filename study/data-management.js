const actions = {
  chat: {
    title: 'チャットログのみを一括削除',
    description: 'UI①〜③のチャットログを削除します。質問票・滞在時間・インタビューと実施状況は残ります。',
    phrase: 'チャットログを削除',
    submit: 'チャットログを削除する'
  },
  reset: {
    title: '全実験データを一括削除（初期化用）',
    description: '全バージョンの質問票・インタビュー・チャットログ・アプリ内の同意記録と事前回答を削除し、全員が最初から参加できる状態に戻します。',
    phrase: '全員分を初期化',
    submit: '全員分を初期化する'
  }
};

export async function removeData(db, kind, phrase) {
  // Never substitute a full reset if chat-only deletion isn't installed.
  if (!Object.hasOwn(actions,kind) || actions[kind].phrase !== phrase)
    throw new Error('confirmation_required');
  const {data,error} = kind === 'chat'
    ? await db.rpc('exp_suite_delete_bulk', {p_kind:'chat', p_confirm:phrase})
    : await db.rpc('study_reset_all', {p_confirm:phrase});
  if (error) throw error;
  if (kind === 'reset') return '全員分を初期化しました。';
  if (!/^\d+$/.test(String(data))) throw new Error('unconfirmed');
  return 'チャットログを' + data + '件削除しました。質問票は保持されています。';
}

function errorText(error) {
  if (['PGRST202','42883','42P01','42703'].includes(error?.code))
    return '削除に必要なSupabaseの設定が不足しています。更新SQLの適用状況を確認してください。';
  if (error?.code === '42501' || /forbidden|researcher required/i.test(error?.message))
    return '削除権限がありません。研究者アカウントを確認してください。';
  return '削除の完了を確認できませんでした。通信状況とデータの状態を確認してください。';
}

export function managementPanel(React, db) {
  const h = React.createElement;
  return function Management({busy, setBusy, refresh}) {
    const [kind,select] = React.useState(null);
    const [text,setText] = React.useState('');
    const [status,report] = React.useState('');
    const running = React.useRef(false);
    const action = actions[kind];
    function choose(value) {
      select(value);
      setText('');
      report('');
    }
    async function submit(event) {
      event.preventDefault();
      if (busy || running.current || !action || text !== action.phrase) return;
      running.current = true;
      setBusy('delete');
      try {
        const message = await removeData(db,kind,text);
        choose(null);
        report(message);
        if (kind === 'reset') await refresh();
      } catch (error) {
        choose(null);
        report(errorText(error));
      } finally {
        running.current = false;
        setBusy('');
      }
    }
    return h('section',{className:'management','aria-label':'実験データの管理'},
      h('h2',null,'実験データの管理'),
      h('p',null,'対象はP01〜P10の全実施回です。Googleフォームの回答とダウンロード済みのファイルには影響しません。'),
      ...Object.entries(actions).map(([key,item]) =>
        h('div',{className:'management-option',key},
          h('button',{type:'button',className:key === 'reset'?'delete-all':'delete-chat',
            disabled:!!busy,'aria-expanded':kind === key,onClick:()=>choose(kind === key?null:key)},item.title),
          h('p',null,item.description),
          kind === key && h('form',{onSubmit:submit},
            h('strong',null,'削除したデータは元に戻せません。'),
            h('label',null,'確認のため「'+item.phrase+'」と入力してください。',
              h('input',{autoComplete:'off',value:text,disabled:!!busy,
                onChange:e=>setText(e.target.value)})),
            h('div',{className:'actions'},
              h('button',{type:'button',disabled:!!busy,onClick:()=>choose(null)},'キャンセル'),
              h('button',{type:'submit',className:'confirm-delete',disabled:!!busy || text!==item.phrase},
                busy==='delete'?'処理中…':item.submit))))),
      status && h('p',{role:'status'},status));
  };
}

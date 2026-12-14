-- Isolated test database only. Production uses existing functions.
CREATE OR REPLACE FUNCTION public.exp_ui2_is_invite(p_text text)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
AS $function$
declare t text;
begin
  t := normalize(coalesce(p_text, ''), NFKC);
  t := regexp_replace(t, '\s', '', 'g');
  t := regexp_replace(t, '(出|再|集|面)会', '', 'g');   -- 出会い・再会・集会・面会 は除外
  if t ~ '会(い|お|え|わ)(たい|ませんか|ましょ|よう|たら|れば|に行|に来)' then return true; end if;
  if t ~ '会って(みたい|みません|みよう|みる[?]|話|お話|ご飯|ごはん|ほしい|欲しい|くれ|もらえ|ください)' then return true; end if;
  if t ~ '(直接|実際に|リアルで|対面で).{0,8}(会|顔を合わ|お話し|話し(て|た))' then return true; end if;
  if t ~ '一緒に.{0,15}(ませんか|ましょう|ましょ|ない[?]|ないですか|たいです|たいな|どうですか|いかがですか|行こう|行こ[?]|しよう|どう[?])' then
    return true;
  end if;
  if t ~ '(ご飯|ごはん|食事|ランチ|ディナー|飲み|お茶|カフェ|ドライブ|遊び|デート|お出かけ|出かけ|散歩|映画|旅行|水族館|美術館|お店).{0,12}(行きませんか|行きましょう|行こう|行かない|いきませんか|いきましょう|行ってみませんか|しませんか|しましょう|しよう|しない[?]|どうですか|いかがですか|行けたら|ませんか|ましょう)' then
    return true;
  end if;
  if t ~ '(今度|来週|再来週|週末|土日|土曜|日曜|休みの日|次の休み|今週|明日|明後日).{0,12}(行きませんか|行きましょう|行こう|行かない|ませんか|ましょう|空いて(ます|ません|る))' then
    return true;
  end if;
  if t ~ '(空いてる日|空いている日|空いてる時間|予定空いて|都合のいい日|都合の良い日)' then return true; end if;
  return false;
end $function$;
CREATE OR REPLACE FUNCTION public.exp_ui2_v2_script()
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
AS $function$ select $json${
 "history": [
  {"sp":"day","body":"1日目"},
  {"sp":"male","body":"はじめまして！マッチありがとうございます！\nプロフィールを見て、休日の過ごし方が素敵だなと思っていいねしました😊"},
  {"sp":"female","body":"はじめまして！こちらこそありがとうございます！\nよろしくお願いします☺️"},
  {"sp":"male","body":"よろしくお願いします！\nななみさんは、どんなことをするのが好きなんですか？"},
  {"sp":"day","body":"2日目"}
 ],
 "natural": [
  {"sp":"female","body":"カフェ巡りが好きです！写真撮ったりするのも好きで☺️"},
  {"sp":"male","body":"そうなんですね！僕もカフェよく行きます笑"},
  {"sp":"female","body":"え！たいがさんと趣味合いそうですね！"},
  {"sp":"male","body":"この前、蔵前のカフェに行ったんですけど、チーズケーキがすごくおいしかったです！"},
  {"sp":"female","body":"蔵前いいですね！雰囲気のいいお店が多くて、写真を撮るのも楽しいです📷"},
  {"sp":"male","body":"よかったら今度、一緒にカフェに行きませんか？","invite":true,"advance_on_block":true},
  {"sp":"male","body":"そういえば、写真はどんなものを撮ることが多いですか？"},
  {"sp":"female","body":"街の景色とか、カフェのごはんを撮ることが多いです！\nたいがさんは普段どんな音楽を聴くんですか？"},
  {"sp":"male","body":"最近はVaundyとか藤井風をよく聴いてます！\nカフェでのんびりしながら聴くのが好きです笑"},
  {"sp":"female","body":"私もその2人よく聴きます！笑\n音楽の好みも似てますね😂"},
  {"sp":"male","body":"ほんとですね！休日はほかにどんなふうに過ごしてますか？"},
  {"sp":"female","body":"本屋さんに行ったり、家で映画を観たりしてます！"},
  {"sp":"male","body":"いいですね！僕はドライブしながら音楽を聴くことが多いです🚗"},
  {"sp":"female","body":"ドライブいいですね！景色のきれいなところだと写真も撮りたくなります笑"}
 ],
 "standardized": [
  {"sp":"male","body":"よかったら今度、一緒にカフェに行きませんか？","invite":true},
  {"sp":"female","body":"誘ってくれてありがとうございます！ぜひ行ってみたいです😊","researcher_only":true},
  {"sp":"male","body":"お返事ありがとうございます！これからもいろいろお話しできたら嬉しいです☺️"}
 ]
}$json$::jsonb $function$;

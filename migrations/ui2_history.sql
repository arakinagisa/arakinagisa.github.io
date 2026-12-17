-- Do not replace a conversation while it is on screen.
DO $check$
BEGIN
  IF EXISTS (
    SELECT FROM public.exp_ui2_rooms r JOIN public.exp_ui2_sessions s USING (room_id, epoch)
    WHERE s.session_status = 'in_progress'
  ) THEN
    RAISE EXCEPTION 'UI2 is in progress';
  END IF;
END $check$;

-- UI② uses this display history before the messages sent during the session.
-- Preserve the existing day markers, prompts and invitation templates.
CREATE OR REPLACE FUNCTION public.exp_ui2_v2_script()
RETURNS jsonb
LANGUAGE sql IMMUTABLE
AS $function$
 SELECT $json${
 "history": [
  {"sp":"day","body":"1日目"},
  {"sp":"male","body":"休日はどんなことをして過ごすことが多いですか？"},
  {"sp":"female","body":"映画を見たり、カフェに行ったりすることが多いです！"},
  {"sp":"male","body":"僕も映画よく見ます！最近何か見ましたか？"},
  {"sp":"female","body":"最近は「ラストマイル」を見ました！結構面白かったです。"},
  {"sp":"male","body":"それ気になってました！どんなジャンルの映画が好きなんですか？"},
  {"sp":"female","body":"ヒューマンドラマとかミステリーが好きです。"},
  {"sp":"male","body":"僕もそのあたりよく見ます。おすすめがあったら教えてください！"},
  {"sp":"female","body":"ぜひ！私もおすすめ知りたいです！"},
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
}$json$::jsonb
$function$;

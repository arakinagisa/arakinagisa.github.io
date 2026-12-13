import { useState } from "react";
import type { Action } from "./quickDateApi";
import {
  dateLabel,
  findInvitation,
  hm,
  START_TIMES,
  upcomingDates,
  type Msg,
} from "./experiment";
export function ResearcherControls({
  messages,
  phase,
  seen,
  busy,
  run,
}: {
  messages: Pick<Msg, "body" | "side">[];
  phase?: string;
  seen?: boolean;
  busy: boolean;
  run: (action: Action, data?: object) => Promise<boolean>;
}) {
  const [open, toggle] = useState(false);
  const invite = findInvitation(messages);
  const [date, setDate] = useState("");
  const [start, setStart] = useState("");
  const [duration, setDuration] = useState(0);
  const hours = duration || invite?.hours || 1;
  const end = hm(Number(start) + hours * 60);
  async function schedule() {
    if (!invite?.replied || !date || !start || busy) return;
    if (
      !confirm(
        `チャットで双方の合意を確認しましたか？\nカフェ・${dateLabel(date)} ${hm(+start)}〜${end}（${hours}時間）で確定します。`,
      )
    )
      return;
    if (
      await run("confirm", {
        start: date + "T" + hm(+start),
        hours,
        count: messages.length,
      })
    )
      toggle(false);
  }
  return (
    <>
      <button
        className="rp-toggle"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        研究者用
      </button>
      {open && (
        <aside className="rp-panel">
          <div className="rp-form">
            <div className="rp-title">UI③ 実験進行</div>
            {phase === "proposed" && (
              <p>
                旧版の未確定の予定があります。実験を切り替える際に初期化してください。
              </p>
            )}
            {phase === "suggested" &&
              (!invite?.replied ? (
                <p>カフェへのお誘いと相手の返信を待っています。</p>
              ) : (
                <>
                  <p>チャットで双方が合意した予定を入力してください。</p>
                  <label>
                    日付
                    <select
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    >
                      <option value="">選択してください</option>
                      {upcomingDates().map((d) => (
                        <option key={d} value={d}>
                          {dateLabel(d)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    開始時刻
                    <select
                      value={start}
                      onChange={(e) => setStart(e.target.value)}
                    >
                      <option value="">選択してください</option>
                      {START_TIMES.map((t) => (
                        <option key={t} value={t}>
                          {hm(t)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    滞在時間
                    <select
                      value={hours}
                      onChange={(e) => setDuration(+e.target.value)}
                    >
                      <option value="1">1時間</option>
                      <option value="2">2時間</option>
                    </select>
                  </label>
                  {start && <p>カフェ・終了予定 {end}</p>}
                  <button
                    className="rp-primary"
                    disabled={busy || !date || !start}
                    onClick={schedule}
                  >
                    予定を確定する
                  </button>
                </>
              ))}
            <button
              className="rp-primary"
              disabled={busy || phase !== "confirmed"}
              onClick={() => run("day")}
            >
              デート当日に進む
            </button>
            <button
              className="rp-primary"
              disabled={busy || phase !== "day"}
              onClick={() => {
                toggle(false);
                run("notify");
              }}
            >
              終了時刻まで進める
            </button>
            <button
              className="rp-primary"
              disabled={busy || phase !== "notified" || !seen}
              onClick={() => {
                if (confirm("体験を終了し、質問票に進みますか？"))
                  run("finish");
              }}
            >
              体験を終了する
            </button>
            {phase === "notified" && !seen && (
              <p>参加者側の通知表示を待っています。</p>
            )}
            <button
              className="rp-danger"
              disabled={busy}
              onClick={() => {
                if (
                  confirm("UI③のみ初期化しますか？ 過去の実験記録は残ります。")
                )
                  run("reset");
              }}
            >
              UI③を初期化
            </button>
          </div>
        </aside>
      )}
    </>
  );
}

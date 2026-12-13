import { useState } from "react";
import type { Action } from "./quickDateApi";
import {
  findInvitation,
  DEMO_START,
  type Msg,
} from "./experiment";
export function ResearcherControls({
  playing,
  messages,
  phase,
  seen,
  busy,
  run,
}: {
  playing: boolean;
  messages: Pick<Msg, "body" | "side">[];
  phase?: string;
  seen?: boolean;
  busy: boolean;
  run: (action: Action, data?: object) => Promise<boolean>;
}) {
  const [open, toggle] = useState(false);
  const invite = findInvitation(messages);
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
            {phase === "suggested" && (
              <p>{playing ? "日程調整の会話を再生中です。" : invite?.replied ? "チャットで合意を確認したら進んでください。" : "お誘いと相手の返信を待っています。"}</p>
            )}
            <button
              className="rp-primary"
              disabled={busy || playing || !(phase === "confirmed" || (phase === "suggested" && invite?.replied))}
              onClick={() => run("day", {start: DEMO_START, count: messages.length})}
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

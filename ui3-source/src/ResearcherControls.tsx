import { useState } from "react";
import type { Action } from "./quickDateApi";
export function ResearcherControls({
  phase,
  seen,
  busy,
  run,
}: {
  phase?: string;
  seen?: boolean;
  busy: boolean;
  run: (action: Action) => void;
}) {
  const [open, toggle] = useState(false);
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
              onClick={() => { toggle(false); run("notify"); }}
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

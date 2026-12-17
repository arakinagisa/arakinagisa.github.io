import { useRef, useState } from "react";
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
  const confirmEnd = useRef<HTMLDialogElement>(null);
  const canFinish = phase === "notified" && seen && !busy;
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
      {phase !== "completed" && (
        <>
          <button
            className="end-button"
            disabled={!canFinish}
            title={canFinish ? "参加者の質問票に進む" : "参加者の画面に終了通知が表示されると終了できます"}
            onClick={() => {
              toggle(false);
              confirmEnd.current?.showModal();
            }}
          >
            終了
          </button>
          <dialog className="qd-end-dialog" ref={confirmEnd} aria-labelledby="finish-title">
            <h2 id="finish-title">体験を終了しますか？</h2>
            <p>終了すると、参加者の画面に質問票が表示されます。</p>
            <div>
              <button onClick={() => confirmEnd.current?.close()}>キャンセル</button>
              <button className="rp-primary" disabled={!canFinish} onClick={() => {
                confirmEnd.current?.close();
                void run("finish");
              }}>終了する</button>
            </div>
          </dialog>
        </>
      )}
      {open && (
        <aside className="rp-panel">
          <div className="rp-form">
            <div className="rp-title">UI③ 実験進行</div>
            {phase === "proposed" && (
              <p>
                旧版の未確定の予定があります。実験を切り替える際に初期化してください。
              </p>
            )}
            {playing && <p>パネルを閉じ、チャット画面をクリックして1つずつ進めてください。</p>}
            {!playing && phase === "suggested" && (
              <p>{invite?.replied ? "チャットで合意を確認したら進んでください。" : "お誘いと相手の返信を待っています。"}</p>
            )}
            {!playing && (phase === "confirmed" || (phase === "suggested" && invite?.replied)) && <button
              className="rp-primary"
              disabled={busy}
              onClick={async () => {
                if (await run("day", {start: DEMO_START, count: messages.length, mode: "click"})) toggle(false);
              }}
            >
              デート当日に進む
            </button>}
            {phase === "notified" && !seen && (
              <p>参加者側の通知表示を待っています。</p>
            )}
            {phase === "notified" && seen && (
              <p>参加者に通知が表示されました。右上の「終了」を押すと質問票へ進めます。</p>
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

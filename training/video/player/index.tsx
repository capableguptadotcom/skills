import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Player, PlayerRef } from "@remotion/player";
import { Main, sceneStarts, totalFrames } from "../src/Main";
import { CHAPTERS } from "../src/chapters";
import { PROMPTS } from "../src/prompts";
import { FPS, H, W } from "../src/kit/theme";

const fmt = (frames: number) => {
  const s = Math.floor(frames / FPS);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const App: React.FC = () => {
  const ref = useRef<PlayerRef>(null);
  const [frame, setFrame] = useState(0);
  const [rate, setRate] = useState(1);
  const [copied, setCopied] = useState<string | null>(null);
  const starts = useMemo(() => sceneStarts(), []);
  const total = useMemo(() => totalFrames(), []);

  useEffect(() => {
    const p = ref.current;
    if (!p) return;
    const onFrame = (e: { detail: { frame: number } }) => setFrame(e.detail.frame);
    p.addEventListener("frameupdate", onFrame);
    return () => p.removeEventListener("frameupdate", onFrame);
  }, []);

  const order = CHAPTERS.flatMap((ch) => ch.scenes.map((s) => ({ ch, s })));
  const currentIdx = order.reduce((acc, x, i) => (frame >= starts[x.s.id] ? i : acc), 0);
  const current = order[currentIdx];

  const stageRef = useRef<HTMLDivElement>(null);
  const seek = useCallback((id: string) => {
    ref.current?.seekTo(starts[id] + 2);
    ref.current?.play();
    const r = stageRef.current?.getBoundingClientRect();
    if (r && (r.top < 0 || r.top > window.innerHeight * 0.5)) stageRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [starts]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "BUTTON") return;
      if (e.key === "]" && order[currentIdx + 1]) seek(order[currentIdx + 1].s.id);
      if (e.key === "[" && order[currentIdx - 1]) seek(order[currentIdx - 1].s.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentIdx, order, seek]);

  const prompts = PROMPTS[current.s.id] ?? [];

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(text);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      setCopied(null);
    }
  };

  return (
    <div className="layout">
      <header>
        <h1>From idea to shipped code</h1>
        <p>How to think with the skills pack — real sessions, real outputs. Use <kbd>[</kbd> <kbd>]</kbd> to jump between scenes.</p>
      </header>
      <main>
        <div className="stage" ref={stageRef}>
          <Player
            ref={ref}
            component={Main}
            durationInFrames={total}
            compositionWidth={W}
            compositionHeight={H}
            fps={FPS}
            controls
            playbackRate={rate}
            style={{ width: "100%", aspectRatio: `${W} / ${H}` }}
            acknowledgeRemotionLicense
          />
          <div className="bar">
            <span className="now">
              <b>{current.ch.title}</b> · {fmt(frame)} / {fmt(total)}
            </span>
            <span className="rates">
              {[1, 1.25, 1.5].map((r) => (
                <button key={r} className={r === rate ? "on" : ""} onClick={() => setRate(r)}>
                  {r}×
                </button>
              ))}
            </span>
          </div>
          <section className="prompts">
            <h2>Typed in this scene</h2>
            {prompts.length === 0 ? <p className="muted">No prompt in this scene — it explains the model.</p> : null}
            {prompts.map((p) => (
              <div className="prompt" key={p.text}>
                <div>
                  {p.skill ? <span className={`skill k-${p.kind}`}>{p.skill}</span> : null}
                  <code>{p.text}</code>
                  {p.note ? <div className="muted note">{p.note}</div> : null}
                </div>
                <button onClick={() => copy(p.text)}>{copied === p.text ? "Copied" : "Copy"}</button>
              </div>
            ))}
          </section>
        </div>
        <nav>
          {CHAPTERS.map((ch, ci) => (
            <div className={`chapter ${ch.id === current.ch.id ? "active" : ""}`} key={ch.id}>
              <button className="ch" onClick={() => seek(ch.scenes[0].id)}>
                <span className="num">{ci + 1}</span>
                <span>
                  <b>{ch.title}</b>
                  <small>{ch.blurb}</small>
                </span>
              </button>
              {ch.id === current.ch.id
                ? ch.scenes.map((s) => (
                    <button key={s.id} className={`sc ${s.id === current.s.id ? "on" : ""}`} onClick={() => seek(s.id)}>
                      <span>{s.label}</span>
                      <small>{fmt(starts[s.id])}</small>
                    </button>
                  ))
                : null}
            </div>
          ))}
        </nav>
      </main>
    </div>
  );
};

createRoot(document.getElementById("root")!).render(<App />);

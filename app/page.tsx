"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const INITIAL_SECONDS = 5 * 60;

export default function Home() {
  const [seconds, setSeconds] = useState(INITIAL_SECONDS);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const endTimeRef = useRef(0);

  const announceFinish = useCallback(() => {
    setIsDone(true);
    setIsRunning(false);
    const AudioContextClass =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = 660;
    gain.gain.setValueAtTime(0.18, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.7);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.7);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    endTimeRef.current = Date.now() + seconds * 1000;
    const timer = window.setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((endTimeRef.current - Date.now()) / 1000),
      );
      setSeconds(remaining);
      if (remaining === 0) {
        window.clearInterval(timer);
        announceFinish();
      }
    }, 200);
    return () => window.clearInterval(timer);
  }, [isRunning, announceFinish]);

  const toggleTimer = () => {
    if (seconds === 0) setSeconds(INITIAL_SECONDS);
    setIsDone(false);
    setIsRunning((running) => !running);
  };

  const reset = () => {
    setIsRunning(false);
    setIsDone(false);
    setSeconds(INITIAL_SECONDS);
  };

  const adjustMinutes = (amount: number) => {
    if (isRunning) return;
    setIsDone(false);
    setSeconds((current) =>
      Math.min(99 * 60, Math.max(60, current + amount * 60)),
    );
  };

  const minutes = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const remainingSeconds = (seconds % 60).toString().padStart(2, "0");

  return (
    <main className={isDone ? "timer-page done" : "timer-page"}>
      <section className="timer-card" aria-label="タイマー">
        <p className="eyebrow">{isDone ? "TIME'S UP" : "TIMER"}</p>

        <div
          className="time"
          role="timer"
          aria-live="polite"
          aria-label={`残り${Math.floor(seconds / 60)}分${seconds % 60}秒`}
        >
          <span>{minutes}</span>
          <span className="colon">:</span>
          <span>{remainingSeconds}</span>
        </div>

        <div className="adjustments" aria-label="時間設定">
          <button
            type="button"
            onClick={() => adjustMinutes(-1)}
            disabled={isRunning || seconds <= 60}
            aria-label="1分減らす"
          >
            − 1分
          </button>
          <button
            type="button"
            onClick={() => adjustMinutes(1)}
            disabled={isRunning || seconds >= 99 * 60}
            aria-label="1分増やす"
          >
            ＋ 1分
          </button>
        </div>

        <div className="actions">
          <button className="primary" type="button" onClick={toggleTimer}>
            {isRunning ? "一時停止" : isDone ? "もう一度" : "スタート"}
          </button>
          <button className="reset" type="button" onClick={reset}>
            リセット
          </button>
        </div>

        <p className="hint">
          {isRunning ? "集中する時間です" : "時間を選んで、スタート"}
        </p>
      </section>
    </main>
  );
}

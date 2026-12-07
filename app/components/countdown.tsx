"use client";
import { useState, useEffect } from "react";

const COUNTDOWN_KEY = "poll-panel-countdown-deadline";
const TWENTY_DAYS = 20 * 24 * 60 * 60 * 1000;

type TimeLeft = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
};

const initialTime: TimeLeft = { days: 20, hours: 0, minutes: 0, seconds: 0 };

function getTimeLeft(milliseconds: number): TimeLeft {
  const remaining = Math.max(0, milliseconds);
  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining % 86_400_000) / 3_600_000),
    minutes: Math.floor((remaining % 3_600_000) / 60_000),
    seconds: Math.floor((remaining % 60_000) / 1_000),
  };
}

const persianNumber = (value: number) =>
  new Intl.NumberFormat("fa-IR", { minimumIntegerDigits: 2 }).format(value);

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(initialTime);

  useEffect(() => {
    let deadline = Number(window.localStorage.getItem(COUNTDOWN_KEY));
    if (!Number.isFinite(deadline) || deadline <= 0) {
      deadline = Date.now() + TWENTY_DAYS;
      window.localStorage.setItem(COUNTDOWN_KEY, String(deadline));
    }

    const update = () => setTimeLeft(getTimeLeft(deadline - Date.now()));
    update();
    const timer = window.setInterval(update, 1_000);

    return () => window.clearInterval(timer);
  }, []);

  const units: { label: string; value: number }[] = [
    { label: "روز", value: timeLeft.days },
    { label: "ساعت", value: timeLeft.hours },
    { label: "دقیقه", value: timeLeft.minutes },
    { label: "ثانیه", value: timeLeft.seconds },
  ];

  return (
    <div className="countdown-page">
      <section className="countdown-card" aria-labelledby="countdown-title">
        <div className="coffee-mark" aria-hidden="true">
          ☕
        </div>
        <p className="eyebrow">یک اتفاق خوش‌طعم در راه است</p>
        <h1 id="countdown-title">تا شروع ماجرا</h1>
        <p className="countdown-description">
          برای دیدن اتفاقی که در راه است، با ما همراه باشید.
        </p>

        <div
          className="countdown"
          role="timer"
          aria-live="off"
          aria-label="شمارش معکوس بیست روزه"
        >
          {units.map(({ label, value }) => (
            <div className="time-unit" key={label}>
              <span className="time-value" dir="ltr">
                {persianNumber(value)}
              </span>
              <span className="time-label">{label}</span>
            </div>
          ))}
        </div>

        <p className="footer-note">لحظه‌شماری برای یک تجربه‌ی تازه</p>
      </section>
    </div>
  );
}

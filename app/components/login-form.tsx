"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginFormProps = {
  isActive: boolean;
  onSwitchToRegister: () => void;
};

export default function LoginForm({
  isActive,
  onSwitchToRegister,
}: LoginFormProps) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");

    if (!/^09\d{9}$/.test(phone) || !password) {
      setNotice("شماره موبایل یا رمز عبور را درست وارد کنید.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, password }),
      });
      const result: { message?: string } = await response.json();
      if (!response.ok) {
        setNotice(result.message ?? "ورود انجام نشد. اطلاعات را بررسی کنید.");
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setNotice("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      className={`registration-content login-content auth-view ${isActive ? "auth-view-active" : "auth-view-after"}`}
      aria-hidden={!isActive}
    >
      <p className="registration-eyebrow">خوش برگشتی</p>
      <h1 id="login-title">دوباره به کافه‌گرد سر بزن</h1>
      <p className="registration-description">
        با شماره موبایل و رمز عبورت وارد شو و ادامه بده.
      </p>

      <form
        className="registration-form login-form"
        onSubmit={handleSubmit}
      >
        <div className="form-field">
          <label htmlFor="login-phone">شماره موبایل</label>
          <div className="phone-input-wrap">
            <span className="phone-prefix" aria-hidden="true">
              🇮🇷 ایران
            </span>
            <input
              id="login-phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="username tel-national"
              placeholder="۰۹۱۲۳۴۵۶۷۸۹"
              maxLength={11}
              dir="ltr"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value.replace(/\D/g, "").slice(0, 11))
              }
            />
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="login-password">رمز عبور</label>
          <div className="login-password-wrap">
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="رمز عبورت را وارد کن"
              dir="rtl"
            />
            <button
              className="password-visibility"
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={
                showPassword ? "پنهان کردن رمز عبور" : "نمایش رمز عبور"
              }
              aria-pressed={showPassword}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="password-eye-icon"
              >
                <path d="M2.5 12s3.3-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.3 6.5-9.5 6.5S2.5 12 2.5 12Z" />
                <circle cx="12" cy="12" r="3" />
                {!showPassword && (
                  <path className="password-eye-slash" d="M4 20 20 4" />
                )}
              </svg>
            </button>
          </div>
        </div>

        <button
          className="registration-submit login-submit"
          type="submit"
          disabled={isSubmitting}
        >
          <span>ورود به حساب</span>
          <span className="submit-arrow" aria-hidden="true">
            ←
          </span>
        </button>

        {notice && (
          <p className="form-notice" role="status">
            {notice}
          </p>
        )}

        <p className="login-register-link">
          هنوز ثبت‌نام نکردی؟{" "}
          <button
            className="auth-text-button"
            type="button"
            onClick={onSwitchToRegister}
          >
            ساخت حساب کاربری
          </button>
        </p>
      </form>
    </div>
  );
}

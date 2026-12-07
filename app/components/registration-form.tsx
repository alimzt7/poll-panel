"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import LoginForm from "./login-form";
import Questionnaire from "./questionnaire";

type RegistrationValues = {
  first_name: string;
  last_name: string;
  phone: string;
};

type RegistrationErrors = Partial<Record<keyof RegistrationValues, string>>;

const initialValues: RegistrationValues = {
  first_name: "",
  last_name: "",
  phone: "",
};

function normalizePhone(value: string) {
  const persianDigits = "۰۱۲۳۴۵۶۷۸۹";
  const arabicDigits = "٠١٢٣٤٥٦٧٨٩";

  return value
    .replace(/[۰-۹]/g, (digit) => String(persianDigits.indexOf(digit)))
    .replace(/[٠-٩]/g, (digit) => String(arabicDigits.indexOf(digit)))
    .replace(/\D/g, "")
    .slice(0, 11);
}

type RegistrationFormProps = {
  initialMode?: "register" | "login";
};

export default function RegistrationForm({
  initialMode = "register",
}: RegistrationFormProps) {
  const [isLogin, setIsLogin] = useState(initialMode === "login");
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registeredUserId, setRegisteredUserId] = useState<number | null>(null);

  function updateValue(field: keyof RegistrationValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setNotice("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: RegistrationErrors = {};
    const firstName = values.first_name.trim();
    const lastName = values.last_name.trim();

    if (!firstName) nextErrors.first_name = "نامت را وارد کن.";
    else if (firstName.length > 20)
      nextErrors.first_name = "نام باید حداکثر ۲۰ نویسه باشد.";

    if (!lastName) nextErrors.last_name = "نام خانوادگی‌ات را وارد کن.";
    else if (lastName.length > 20)
      nextErrors.last_name = "نام خانوادگی باید حداکثر ۲۰ نویسه باشد.";

    if (!/^09\d{9}$/.test(values.phone)) {
      nextErrors.phone =
        "شماره موبایل باید با ۰۹ شروع شود و ۱۱ رقم داشته باشد.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setNotice("");
      return;
    }

    setIsSubmitting(true);
    setNotice("");

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const result: { message?: string; id?: number } = await response.json();

      if (!response.ok) {
        setNotice(result.message ?? "ثبت اطلاعات انجام نشد.");
        return;
      }

      if (typeof result.id === "number") {
        setRegisteredUserId(result.id);
      } else {
        setNotice(
          result.message ?? "اطلاعات ثبت شد. برای ادامه دوباره تلاش کن.",
        );
      }
    } catch {
      setNotice("ارتباط با سرور برقرار نشد. دوباره تلاش کن.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (registeredUserId !== null) {
    return <Questionnaire userId={registeredUserId} />;
  }

  return (
    <main className="registration-page">
      <div
        className="registration-orbit registration-orbit-one"
        aria-hidden="true"
      />
      <div
        className="registration-orbit registration-orbit-two"
        aria-hidden="true"
      />

      <div className="registration-layout">
        <section
          className="registration-panel"
          aria-labelledby={isLogin ? "login-title" : "registration-title"}
        >
          <Link className="brand" href="/" aria-label="صفحه اصلی">
            <span className="brand-icon" aria-hidden="true">
              ☕
            </span>
            <span>کافه‌گرد</span>
          </Link>

          <div className="auth-view-stack">
            <div
              className={`registration-content auth-view ${isLogin ? "auth-view-before" : "auth-view-active"}`}
              aria-hidden={isLogin}
            >
            <p className="registration-eyebrow">شروع یک تجربه‌ی تازه</p>
            <h1 id="registration-title">اول، با هم آشنا بشیم</h1>
            <p className="registration-description">
              برای ساخت پروفایلت، نام و شماره موبایلت را وارد کن. بیشتر از یک
              دقیقه طول نمی‌کشد.
            </p>

            <form
              className="registration-form"
              onSubmit={handleSubmit}
              noValidate
            >
              <div className="name-fields">
                <div className="form-field">
                  <label htmlFor="first_name">نام</label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    autoComplete="given-name"
                    placeholder="مثلاً علی"
                    maxLength={20}
                    value={values.first_name}
                    onChange={(event) =>
                      updateValue("first_name", event.target.value)
                    }
                    aria-invalid={Boolean(errors.first_name)}
                    aria-describedby={
                      errors.first_name ? "first-name-error" : undefined
                    }
                  />
                  {errors.first_name && (
                    <span className="field-error" id="first-name-error">
                      {errors.first_name}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="last_name">نام خانوادگی</label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    autoComplete="family-name"
                    placeholder="مثلاً محمدی"
                    maxLength={20}
                    value={values.last_name}
                    onChange={(event) =>
                      updateValue("last_name", event.target.value)
                    }
                    aria-invalid={Boolean(errors.last_name)}
                    aria-describedby={
                      errors.last_name ? "last-name-error" : undefined
                    }
                  />
                  {errors.last_name && (
                    <span className="field-error" id="last-name-error">
                      {errors.last_name}
                    </span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="phone">شماره موبایل</label>
                <div
                  className={`phone-input-wrap${errors.phone ? " phone-input-invalid" : ""}`}
                >
                  <span className="phone-prefix" aria-hidden="true">
                    🇮🇷 ایران
                  </span>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="۰۹۱۲۳۴۵۶۷۸۹"
                    maxLength={11}
                    dir="ltr"
                    value={values.phone}
                    onChange={(event) =>
                      updateValue("phone", normalizePhone(event.target.value))
                    }
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={
                      errors.phone ? "phone-error phone-help" : "phone-help"
                    }
                  />
                </div>
                {errors.phone ? (
                  <span className="field-error" id="phone-error">
                    {errors.phone}
                  </span>
                ) : (
                  <span className="field-hint" id="phone-help">
                    شماره را با ۰۹ وارد کن؛ کد تأیید در این مرحله لازم نیست.
                  </span>
                )}
              </div>

              <button
                className="registration-submit"
                type="submit"
                disabled={isSubmitting}
              >
                <span>{isSubmitting ? "در حال ثبت..." : "ثبت اطلاعات"}</span>
                <span className="submit-arrow" aria-hidden="true">
                  ←
                </span>
              </button>

              {notice && (
                <p className="form-notice" role="status">
                  {notice}
                </p>
              )}

              <p className="registration-terms">
                با ادامه، اطلاعاتت برای ساخت پروفایل در اختیار پروژه قرار
                می‌گیرد.
              </p>
              <p className="login-register-link">
                قبلاً حساب ساختی؟{" "}
                <button
                  className="auth-text-button"
                  type="button"
                  onClick={() => setIsLogin(true)}
                >
                  ورود به حساب
                </button>
              </p>
            </form>
            </div>
            <LoginForm
              isActive={isLogin}
              onSwitchToRegister={() => setIsLogin(false)}
            />
          </div>
        </section>

        <aside
          className="registration-aside"
          aria-label="درباره تجربه کافه‌گرد"
        >
          <div className="aside-topline">
            <span className="aside-live-dot" />
            <span>سلیقه‌ی تو، تجربه‌ی تو</span>
          </div>

          <div className="coffee-art" aria-hidden="true">
            <span className="coffee-steam steam-one" />
            <span className="coffee-steam steam-two" />
            <span className="coffee-steam steam-three" />
            <span className="coffee-cup">
              <span />
            </span>
            <span className="coffee-saucer" />
            <span className="coffee-bean bean-one" />
            <span className="coffee-bean bean-two" />
          </div>

          <div
            className="aside-copy auth-aside-copy"
            key={isLogin ? "login-copy" : "register-copy"}
          >
            {isLogin ? (
              <>
                <p className="aside-kicker">دوباره خوش آمدی</p>
                <h2>ادامه‌ی تجربه‌ی کافه‌گرد منتظر توست.</h2>
                <p>وارد حساب شو و انتخاب‌ها و پاسخ‌هایت را ادامه بده.</p>
              </>
            ) : (
              <>
                <p className="aside-kicker">یک فنجان نزدیک‌تر</p>
                <h2>کافه‌ی ایده‌آلت را با سلیقه‌ی خودت بساز.</h2>
                <p>
                  چند پرسش کوتاه جواب بده تا بهتر بشناسیمت و تجربه‌ای مطابق
                  حال‌وهوایت بسازیم.
                </p>
              </>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";

type AnswerOption = {
  value: string;
  title: string;
  description: string;
  image?: string;
};

type Question = {
  id: number;
  title: string;
  description: string;
  options: AnswerOption[];
};

type UserAnswer = {
  answer: string;
  comment: string;
};

const questions: Question[] = [
  {
    id: 1,
    title: "چه سبک کافه‌رستورانی را می‌پسندی؟",
    description: "فضایی را انتخاب کن که بیشتر دوست داری در آن وقت بگذرانی.",
    options: [
      {
        value: "modern",
        title: "مدرن و مینیمال",
        description: "فضای روشن، ساده و امروزی با طراحی خلوت.",
        image: "/images/cafe-modern.webp",
      },
      {
        value: "industrial",
        title: "صنعتی و شهری",
        description: "آجر و فلز، نور گرم و حال‌وهوای پرانرژی.",
        image: "/images/cafe-industrial.webp",
      },
      {
        value: "traditional",
        title: "سنتی و ایرانی",
        description:
          "حیاط خانه‌ای قدیمی با حوض فیروزه‌ای و حال‌وهوای اصیل اصفهان.",
        image: "/images/cafe-traditional.webp",
      },
      {
        value: "open-air",
        title: "فضای باز",
        description: "نشستن در حیاط روباز، زیر آسمان و کنار هوای آزاد.",
        image: "/images/cafe-garden.webp",
      },
    ],
  },
  {
    id: 2,
    title: "زمانی که میری کافه بیشتر چی سفارش میدی؟",
    description: "انتخابت کمک می‌کند پیشنهادهای منو به سلیقه‌ات نزدیک‌تر شود.",
    options: [
      {
        value: "coffee-dessert",
        title: "قهوه و دسر",
        description: "قهوه‌های تخصصی، کیک و شیرینی تازه.",
      },
      {
        value: "brunch",
        title: "صبحانه و برانچ",
        description: "صبحانه‌های متنوع و بشقاب‌های سبک.",
      },
      {
        value: "iranian",
        title: "غذای ایرانی",
        description: "خوراک‌های ایرانی با عطر و طعم خانگی.",
      },
      {
        value: "international",
        title: "غذای بین‌المللی",
        description: "پاستا، برگر و انتخاب‌های متنوع جهانی.",
      },
    ],
  },
  {
    id: 3,
    title: "معمولا چه زمانی را برای رفتن به کافه انتخاب می کنی؟",
    description: "زمانی را انتخاب کن که بیشتر با برنامه‌ات جور است.",
    options: [
      {
        value: "morning",
        title: "صبح",
        description: "برای شروع آرام روز و صبحانه.",
      },
      {
        value: "noon",
        title: "ظهر",
        description: "برای ناهار یا یک قرار کوتاه.",
      },
      {
        value: "evening",
        title: "عصر و شب",
        description: "برای گپ‌وگفت و شام دوستانه.",
      },
      {
        value: "late",
        title: "فرقی نمی‌کند",
        description: "هر وقت حال‌وهوای کافه داشته باشم.",
      },
    ],
  },
  {
    id: 4,
    title: "بیشتر دوست داری چطور در کافه وقت بگذرانی؟",
    description: "تجربه‌ای را انتخاب کن که بیشتر مورد پسندت هست.",
    options: [
      {
        value: "alone",
        title: "تنهایی",
        description: "کمی خلوت، مطالعه یا کار شخصی.",
      },
      {
        value: "partner",
        title: "دو نفره",
        description: "یک قرار صمیمی و آرام.",
      },
      {
        value: "friends",
        title: "دوستان",
        description: "دورهمی و گفت‌وگوهای طولانی.",
      },
      {
        value: "family",
        title: "خانواده",
        description: "فضایی راحت برای همه اعضای خانواده.",
      },
    ],
  },
  {
    id: 5,
    title: "در انتخاب یک کافه، چه چیزی بیشتر برایت اهمیت دارد؟",
    description: "مهم‌ترین معیار خودت را مشخص کن.",
    options: [
      {
        value: "taste",
        title: "کیفیت و طعم",
        description: "مواد خوب و مزه‌ای که به یاد بماند.",
      },
      {
        value: "design",
        title: "فضا و طراحی",
        description: "محیط زیبا و دلنشین برای ماندن.",
      },
      {
        value: "service",
        title: "برخورد و سرویس",
        description: "میزبانی خوب و رسیدگی سریع.",
      },
      {
        value: "value",
        title: "قیمت مناسب",
        description: "کیفیت خوب در برابر هزینه‌ای منطقی.",
      },
    ],
  },
  {
    id: 6,
    title: "چه حال‌وهوایی را برای کافه‌گردی ترجیح می‌دهی؟",
    description: "آخرین انتخاب؛ حسی را انتخاب کن که بیشتر دوست داری.",
    options: [
      {
        value: "quiet",
        title: "آرام و دنج",
        description: "موسیقی ملایم و فرصتی برای تمرکز.",
      },
      {
        value: "lively",
        title: "زنده و پرجنب‌وجوش",
        description: "انرژی جمع و گفت‌وگوی پرشور.",
      },
      {
        value: "romantic",
        title: "صمیمی و رمانتیک",
        description: "نور گرم و فضایی دلنشین.",
      },
      {
        value: "open",
        title: "باز و پرنور",
        description: "پنجره‌های بزرگ و ارتباط با بیرون.",
      },
    ],
  },
];

export default function Questionnaire({ userId }: { userId: number }) {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, UserAnswer>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const question = questions[questionIndex];
  const isComplete = questionIndex === questions.length;
  const currentAnswer = answers[questionIndex];
  const selectedAnswer = currentAnswer?.answer;

  function selectAnswer(value: string) {
    setSubmitError("");
    setAnswers((current) => ({
      ...current,
      [questionIndex]: {
        answer: value,
        comment: current[questionIndex]?.comment ?? "",
      },
    }));
  }

  function updateComment(comment: string) {
    setSubmitError("");
    setAnswers((current) => ({
      ...current,
      [questionIndex]: {
        answer: current[questionIndex]?.answer ?? "",
        comment,
      },
    }));
  }

  function goBack() {
    setQuestionIndex((current) => Math.max(0, current - 1));
  }

  async function goForward() {
    if (!selectedAnswer || isSubmitting) return;

    if (questionIndex < questions.length - 1) {
      setQuestionIndex((current) => current + 1);
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          answers: questions.map((item, index) => ({
            question_id: item.id,
            answer: answers[index]?.answer ?? "",
            comment: answers[index]?.comment.trim() ?? "",
          })),
        }),
      });

      const result: { message?: string } = await response
        .json()
        .catch(() => ({}));

      if (!response.ok) {
        setSubmitError(result.message ?? "ثبت پاسخ‌ها انجام نشد. دوباره تلاش کن.");
        return;
      }

      setQuestionIndex(questions.length);
    } catch {
      setSubmitError("ارتباط با سرور برقرار نشد. دوباره تلاش کن.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="questionnaire-page">
      <section className="questionnaire-card" aria-live="polite">
        <header className="questionnaire-header">
          <Link className="brand" href="/" aria-label="صفحه اصلی">
            <span className="brand-icon" aria-hidden="true">
              ✦
            </span>
            <span>کافه‌گرد</span>
          </Link>
          <span className="questionnaire-user">پروفایل {userId} ثبت شد</span>
        </header>

        {isComplete ? (
          <div className="questionnaire-complete">
            <span className="complete-mark" aria-hidden="true">
              ✓
            </span>
            <p className="questionnaire-eyebrow">ممنون از همراهی‌ات</p>
            <h1>سلیقه‌ات را شناختیم!</h1>
            <p>پاسخ‌هایت با موفقیت ثبت شدند. ممنون از همراهی‌ات.</p>
          </div>
        ) : (
          <>
            <div className="questionnaire-progress-row">
              <span>
                سوال {questionIndex + 1} از {questions.length}
              </span>
              <span>
                {Math.round(((questionIndex + 1) / questions.length) * 100)}٪
              </span>
            </div>
            <div
              className="questionnaire-progress"
              role="progressbar"
              aria-label="پیشرفت پرسشنامه"
              aria-valuemin={0}
              aria-valuemax={questions.length}
              aria-valuenow={questionIndex + 1}
            >
              <span
                style={{
                  width: `${((questionIndex + 1) / questions.length) * 100}%`,
                }}
              />
            </div>

            <div className="questionnaire-heading">
              <p className="questionnaire-eyebrow">یک انتخاب کوتاه</p>
              <h1>{question.title}</h1>
              <p>{question.description}</p>
            </div>

            <div
              className={`answer-options${questionIndex === 0 ? " answer-options-concepts" : ""}`}
            >
              {question.options.map((option) => (
                <button
                  className={`answer-option${selectedAnswer === option.value ? " answer-option-selected" : ""}${option.image ? " answer-option-image" : ""}`}
                  key={option.value}
                  type="button"
                  aria-pressed={selectedAnswer === option.value}
                  onClick={() => selectAnswer(option.value)}
                >
                  {option.image && (
                    <span
                      className="answer-option-photo"
                      role="img"
                      aria-label={`تصویر فضای ${option.title}`}
                      style={{ backgroundImage: `url("${option.image}")` }}
                    />
                  )}
                  <span className="answer-option-copy">
                    <span className="answer-option-title">{option.title}</span>
                    <span className="answer-option-description">
                      {option.description}
                    </span>
                  </span>
                  <span className="answer-option-check" aria-hidden="true">
                    ✓
                  </span>
                </button>
              ))}
            </div>

            <div className="question-comment-field">
              <label htmlFor={`question-comment-${questionIndex}`}>
                نظر شما یا توضیحات بیشتر <span>(اختیاری)</span>
              </label>
              <textarea
                id={`question-comment-${questionIndex}`}
                name={`question-${questionIndex + 1}-comment`}
                rows={3}
                maxLength={1000}
                placeholder="اگر نکته‌ای درباره انتخابت داری، اینجا بنویس..."
                value={currentAnswer?.comment ?? ""}
                onChange={(event) => updateComment(event.target.value)}
              />
              <span className="question-comment-hint">
                نوشتن توضیح الزامی نیست.
              </span>
            </div>

            {submitError && (
              <p className="form-notice" role="alert">
                {submitError}
              </p>
            )}

            <footer className="questionnaire-controls">
              <button
                className="questionnaire-back"
                type="button"
                onClick={goBack}
                disabled={questionIndex === 0}
              >
                قبلی
              </button>
              <button
                className="questionnaire-next"
                type="button"
                onClick={goForward}
                disabled={!selectedAnswer || isSubmitting}
              >
                {isSubmitting
                  ? "در حال ذخیره..."
                  : questionIndex === questions.length - 1
                    ? "ثبت پاسخ‌ها"
                    : "سوال بعدی"}
                <span aria-hidden="true">←</span>
              </button>
            </footer>
          </>
        )}
      </section>
    </main>
  );
}

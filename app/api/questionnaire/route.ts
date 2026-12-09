import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getDbPool } from "../../../lib/db";

type SubmittedAnswer = {
  question_id: number;
  answer: string;
  comment: string;
};

const allowedAnswers: Record<number, ReadonlySet<string>> = {
  1: new Set(["modern", "industrial", "traditional", "open-air"]),
  2: new Set(["coffee-dessert", "brunch", "iranian", "international"]),
  3: new Set(["morning", "noon", "evening", "late"]),
  4: new Set(["alone", "partner", "friends", "family"]),
  5: new Set(["taste", "design", "service", "value"]),
  6: new Set(["quiet", "lively", "romantic", "open"]),
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function invalidAnswersResponse() {
  return Response.json(
    { message: "پاسخ‌های پرسشنامه معتبر نیستند. دوباره بررسی کن." },
    { status: 400 },
  );
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidAnswersResponse();
  }

  if (
    !isRecord(body) ||
    !Number.isSafeInteger(body.userId) ||
    Number(body.userId) < 1
  ) {
    return Response.json(
      { message: "شناسه کاربر معتبر نیست." },
      { status: 400 },
    );
  }

  if (!Array.isArray(body.answers) || body.answers.length !== 6) {
    return invalidAnswersResponse();
  }

  const userId = Number(body.userId);
  const submittedAnswers: SubmittedAnswer[] = [];
  const seenQuestionIds = new Set<number>();

  for (const item of body.answers) {
    if (!isRecord(item)) return invalidAnswersResponse();

    const questionId = item.question_id;
    const answer = typeof item.answer === "string" ? item.answer.trim() : "";
    const comment =
      item.comment === undefined
        ? ""
        : typeof item.comment === "string"
          ? item.comment.trim()
          : null;

    if (
      typeof questionId !== "number" ||
      !Number.isInteger(questionId) ||
      !allowedAnswers[questionId] ||
      seenQuestionIds.has(questionId) ||
      !allowedAnswers[questionId].has(answer) ||
      comment === null ||
      comment.length > 1000
    ) {
      return invalidAnswersResponse();
    }

    seenQuestionIds.add(questionId);
    submittedAnswers.push({ question_id: questionId, answer, comment });
  }

  if (seenQuestionIds.size !== 6) return invalidAnswersResponse();

  const commentText = JSON.stringify({
    version: 1,
    answers: submittedAnswers.sort(
      (first, second) => first.question_id - second.question_id,
    ),
  });

  let connection;

  try {
    connection = await getDbPool().getConnection();
    await connection.beginTransaction();

    const [users] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM users WHERE id = ? FOR UPDATE",
      [userId],
    );

    if (users.length === 0) {
      await connection.rollback();
      return Response.json({ message: "کاربر پیدا نشد." }, { status: 404 });
    }

    const [existingAnswers] = await connection.execute<RowDataPacket[]>(
      "SELECT id FROM comments WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (existingAnswers.length > 0) {
      await connection.rollback();
      return Response.json(
        { message: "پاسخ‌های شما قبلاً ثبت شده‌اند." },
        { status: 409 },
      );
    }

    await connection.execute<ResultSetHeader>(
      "INSERT INTO comments (user_id, comment_text) VALUES (?, ?)",
      [userId, commentText],
    );
    await connection.commit();

    return Response.json(
      { message: "پاسخ‌ها با موفقیت ثبت شدند." },
      { status: 201 },
    );
  } catch (error) {
    if (connection) await connection.rollback().catch(() => undefined);
    console.error("Questionnaire submission failed:", error);

    return Response.json(
      { message: "ثبت پاسخ‌ها انجام نشد. دوباره تلاش کن." },
      { status: 500 },
    );
  } finally {
    connection?.release();
  }
}

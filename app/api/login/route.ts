import type { RowDataPacket } from "mysql2";
import { getDbPool } from "../../../lib/db";
import { sessionCookie } from "../../../lib/session";

type UserRow = RowDataPacket & { id: number };

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json({ message: "درخواست ورود معتبر نیست." }, { status: 400 });
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return Response.json({ message: "درخواست ورود معتبر نیست." }, { status: 400 });
  }

  const credentials = body as Record<string, unknown>;
  const phone = typeof credentials.phone === "string" ? credentials.phone.trim() : "";
  const password = typeof credentials.password === "string" ? credentials.password : "";

  if (!/^09\d{9}$/.test(phone) || password.length === 0 || password.length > 255) {
    return Response.json(
      { message: "شماره موبایل یا رمز عبور اشتباه است." },
      { status: 401 },
    );
  }

  try {
    const [users] = await getDbPool().execute<UserRow[]>(
      "SELECT id FROM users WHERE phone = ? AND password = ? LIMIT 1",
      [phone, password],
    );

    if (users.length === 0) {
      return Response.json(
        { message: "شماره موبایل یا رمز عبور اشتباه است." },
        { status: 401 },
      );
    }

    return Response.json(
      { message: "ورود موفق بود." },
      {
        status: 200,
        headers: {
          "Set-Cookie": sessionCookie(users[0].id, "authenticated"),
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (error) {
    console.error("Login failed:", error);
    return Response.json(
      { message: "ورود انجام نشد. کمی بعد دوباره تلاش کنید." },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}

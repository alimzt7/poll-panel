import type { ResultSetHeader } from "mysql2";
import { getDbPool } from "../../../lib/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const first_name =
      typeof body.first_name === "string" ? body.first_name.trim() : "";
    const last_name =
      typeof body.last_name === "string" ? body.last_name.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";

    if (
      !first_name ||
      first_name.length > 20 ||
      !last_name ||
      last_name.length > 20 ||
      !/^09\d{9}$/.test(phone)
    ) {
      return Response.json(
        { message: "نام، نام خانوادگی یا شماره موبایل معتبر نیست." },
        { status: 400 },
      );
    }

    const [result] = await getDbPool().execute<ResultSetHeader>(
      "INSERT INTO users (first_name, last_name, phone) VALUES (?, ?, ?)",
      [first_name, last_name, phone],
    );

    return Response.json(
      { message: "ثبت‌نام با موفقیت انجام شد.", id: result.insertId },
      { status: 201 },
    );
  } catch (error) {
    console.error("Registration failed:", error);

    return Response.json(
      { message: "ثبت اطلاعات انجام نشد." },
      { status: 500 },
    );
  }
}

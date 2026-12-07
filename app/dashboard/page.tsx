import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Countdown from "../components/countdown";
import { readSessionToken, SESSION_COOKIE_NAME } from "../../lib/session";

async function AuthenticatedDashboard() {
  const cookieStore = await cookies();
  const session = readSessionToken(cookieStore.get(SESSION_COOKIE_NAME)?.value);

  if (!session || session.scope !== "authenticated") {
    redirect("/login");
  }

  return <Countdown />;
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p>در حال بررسی ورود...</p>}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}

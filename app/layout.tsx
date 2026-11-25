import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "شمارش معکوس",
  description: "شمارش معکوس تا شروع ماجرا",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

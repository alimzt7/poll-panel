import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const yekanFont = localFont({
  src: "./fonts/yekan-regular.woff",
  variable: "--font-yekan",
  display: "swap",
});

export const metadata: Metadata = {
  title: "شمارش معکوس",
  description: "شمارش معکوس تا شروع ماجرا",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fa" dir="rtl" className={`${yekanFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

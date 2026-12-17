import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smartroute",
  description: "Bus levy payments for Lusaka drivers",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-green-50 text-neutral-900 dark:bg-[#0f1a12] dark:text-neutral-100">
        <header className="bg-green-900 px-4 py-3 text-xl font-extrabold text-white">Smartroute</header>
        {children}
      </body>
    </html>
  );
}

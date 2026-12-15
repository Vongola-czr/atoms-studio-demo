import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atoms Studio — Multi-Agent AI App Builder",
  description:
    "Next-generation multi-agent AI platform demo: describe your idea, watch Mike, Iris, Bob, Alex & Sarah collaborate, and preview/edit live web apps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="antialiased bg-[#09090b] text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "./components/Sidebar";

export const metadata: Metadata = {
  title: "Justice AI — Legal Intelligence Platform",
  description: "AI-powered legal case analysis, clause detection, and strategy generation for lawyers and legal teams.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ display: "flex", minHeight: "100vh", background: "var(--bg-base)" }}>
        <Sidebar />
        <main style={{ flex: 1, marginLeft: "240px", padding: "32px", overflowY: "auto", minHeight: "100vh" }}>
          {children}
        </main>
      </body>
    </html>
  );
}

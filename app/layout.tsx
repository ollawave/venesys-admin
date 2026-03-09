import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import AuthGuard from "@/components/AuthGuard";

export const metadata: Metadata = {
  title: "VENESYS Admin",
  description: "VENESYS Admin Management",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <AuthGuard>
          <div className="min-h-screen flex">
            <Sidebar />
            <main className="flex-1">{children}</main>
          </div>
        </AuthGuard>
      </body>
    </html>
  );
}

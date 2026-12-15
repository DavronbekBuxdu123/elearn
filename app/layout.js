import "./globals.css";
import { AppProvider } from "@/lib/store";
import Navbar from "@/components/Navbar";
import AITutorDrawer from "@/components/AITutorDrawer";
import { Suspense } from "react";

export const metadata = {
  title: "EduFlow — AI-Powered Learning Without Limits",
  description: "Premium AI-powered online learning platform for developers, designers, and business professionals.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen">
        <AppProvider>
          <Suspense fallback={<div className="h-16 bg-white border-b border-slate-200" />}>
            <Navbar />
          </Suspense>
          <main>
            <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>}>
              {children}
            </Suspense>
          </main>
          <AITutorDrawer />
        </AppProvider>
      </body>
    </html>
  );
}

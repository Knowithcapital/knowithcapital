import type { Metadata } from "next";
import { fraunces, manrope, ibmMonoDashboard } from "@/fonts";
import Sidebar from "@/components/Sidebar";
import AuthGuard from "@/components/AuthGuard";
import "./dashboard.css";

// Staff and member tools are not for search engines
export const metadata: Metadata = { title: "Knowith Capital", robots: { index: false, follow: false } };

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className={`dashboard-root ${fraunces.variable} ${manrope.variable} ${ibmMonoDashboard.variable} ${manrope.className} bg-[var(--ink)] text-white antialiased min-h-screen relative`}>
      <AuthGuard>
        <Sidebar />
        {/* Fixed-height scroll area: chat tools fill it (input pinned to the bottom); admin pages scroll inside it */}
        <main className="lg:ml-[260px] pt-14 lg:pt-0 h-[100dvh] overflow-y-auto bg-[#050505] print:ml-0 print:pt-0 print:h-auto print:overflow-visible print:bg-white">
          {children}
        </main>
      </AuthGuard>
    </div>
  );
}

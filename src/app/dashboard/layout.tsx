
import type { ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { AnalysisJobsProvider } from "@/components/analysis/analysis-jobs-provider";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard>
      <AnalysisJobsProvider>
        <section>{children}</section>
      </AnalysisJobsProvider>
    </AuthGuard>
  );
}

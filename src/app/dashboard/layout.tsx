import type { ReactNode } from "react";
import { AuthGuard } from "@/components/auth/auth-guard";

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <AuthGuard>
      <section>{children}</section>
    </AuthGuard>
  );
}
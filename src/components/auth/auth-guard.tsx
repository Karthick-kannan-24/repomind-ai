"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/api";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    let active = true;

    async function checkAuthentication() {
      try {
        const response = await getCurrentUser();

        if (!response.success || !response.user) {
          throw new Error("Authentication required");
        }

        if (active) {
          setIsAuthenticated(true);
        }
      } catch {
        if (active) {
          router.replace("/signin");
        }
      } finally {
        if (active) {
          setIsChecking(false);
        }
      }
    }

    checkAuthentication();

    return () => {
      active = false;
    };
  }, [router]);

  if (isChecking || !isAuthenticated) return null;

  return <>{children}</>;
}

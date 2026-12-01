"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getCurrentUser } from "@/lib/api";

export function GuestGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isGuest, setIsGuest] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkSession() {
      try {
        const response = await getCurrentUser();

        if (response.success && response.user) {
          router.replace("/dashboard");
          return;
        }

        if (active) {
          setIsGuest(true);
        }
      } catch {
        if (active) {
          setIsGuest(true);
        }
      } finally {
        if (active) {
          setIsChecking(false);
        }
      }
    }

    checkSession();

    return () => {
      active = false;
    };
  }, [router]);

  if (isChecking || !isGuest) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0910]">
        <p className="text-sm text-white/60">Checking your session...</p>
      </div>
    );
  }

  return <>{children}</>;
}

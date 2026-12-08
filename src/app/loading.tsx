
import { Sparkles } from "lucide-react";

export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0B0910]">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-pulse rounded-2xl bg-[#7955D9]/20 blur-xl" />

        <div className="relative flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-[#7955D9] shadow-[0_0_32px_rgba(121,85,217,0.3)]">
          <Sparkles
            size={26}
            className="animate-spin text-white [animation-duration:3s]"
          />
        </div>
      </div>
    </div>
  );
}

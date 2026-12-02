import type { FindingSeverity } from "@/types/finding";

interface SeverityBadgeProps {
  severity: FindingSeverity;
}

const severityStyles: Record<FindingSeverity, string> = {
  critical: "border-red-500/20 bg-red-500/10 text-red-400",
  high: "border-orange-500/20 bg-orange-500/10 text-orange-400",
  medium: "border-amber-500/20 bg-amber-500/10 text-amber-400",
  low: "border-blue-500/20 bg-blue-500/10 text-blue-400",
  info: "border-slate-500/20 bg-slate-500/10 text-slate-400",
};

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${severityStyles[severity]}`}
    >
      {severity}
    </span>
  );
}
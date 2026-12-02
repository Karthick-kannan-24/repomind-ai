import type { ScanResult } from "@/types/analysis-api";
import {
  FileCode2,
  FolderGit2,
  Database,
  Layers3,
  HardDrive,
} from "lucide-react";

interface ScanProgressProps {
  scan: ScanResult;
}

export function ScanProgress({ scan }: ScanProgressProps) {
  const { stats, techStack } = scan;

  const scanItems = [
    { label: "Total files", value: stats.totalFiles, icon: FolderGit2 },
    { label: "Eligible files", value: stats.eligibleFiles, icon: FileCode2 },
    { label: "Selected files", value: stats.selectedFiles, icon: Layers3 },
    { label: "Fetched source files", value: stats.fetchedSourceFiles, icon: Database },
    { label: "Skipped files", value: stats.skippedFiles, icon: HardDrive },
  ];

  const stackGroups = [
    { label: "Languages", items: techStack.languages },
    { label: "Frameworks", items: techStack.frameworks },
    { label: "Libraries", items: techStack.libraries },
    { label: "Databases", items: techStack.databases },
    { label: "Tools", items: techStack.tools },
  ];

  return (
    <section
      aria-label="Scan statistics"
      className="space-y-5 rounded-2xl border border-[#2B2535] bg-[#15121B] p-5"
    >
      <div>
        <h3 className="text-sm font-medium text-[#F4F1F8]">
          Repository scan statistics
        </h3>
        <p className="mt-1 text-xs text-[#80778F]">
          Files discovered and processed during repository scanning
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {scanItems.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="rounded-xl border border-[#2B2535] bg-[#0F0C15] p-3"
          >
            <Icon size={16} className="text-[#A78BFA]" />
            <p className="mt-3 text-lg font-semibold text-[#F4F1F8]">
              {value.toLocaleString("en-IN")}
            </p>
            <p className="mt-1 text-[10px] text-[#80778F]">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-[#2B2535] bg-[#0F0C15] p-4">
          <p className="text-xs text-[#80778F]">Context size</p>
          <p className="mt-2 text-lg font-semibold text-[#F4F1F8]">
            {stats.contextCharacters.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[10px] text-[#80778F]">Characters</p>
        </div>

        <div className="rounded-xl border border-[#2B2535] bg-[#0F0C15] p-4">
          <p className="text-xs text-[#80778F]">Estimated tokens</p>
          <p className="mt-2 text-lg font-semibold text-[#F4F1F8]">
            {stats.estimatedTokens.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-[10px] text-[#80778F]">AI context estimate</p>
        </div>
      </div>

      {(stats.contextTruncated || scan.treeTruncated) && (
        <p className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-5 text-amber-400">
          {[
            stats.contextTruncated && "Source context was truncated.",
            scan.treeTruncated && "Repository file tree was truncated.",
          ]
            .filter(Boolean)
            .join(" ")}
        </p>
      )}

      <div className="border-t border-[#2B2535] pt-5">
        <h3 className="mb-4 text-sm font-medium text-[#F4F1F8]">
          Detected technology stack
        </h3>

        <div className="space-y-4">
          {stackGroups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[#80778F]">
                {group.label}
              </p>

              <div className="flex flex-wrap gap-2">
                {group.items.length > 0 ? (
                  group.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#403354] bg-[#211A2B] px-2.5 py-1.5 text-xs text-[#C5B8D8]"
                    >
                      {item}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-[#62596E]">
                    None detected
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
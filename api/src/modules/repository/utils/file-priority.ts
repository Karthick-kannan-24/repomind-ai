
const criticalPriorityPatterns = [
  /^package\.json$/,
  /^tsconfig\.json$/,
  /^next\.config\./,
  /^vite\.config\./,
  /^webpack\.config\./,
  /^\.env\.example$/,
  /^dockerfile$/i,
  /^docker-compose/i,
  /^readme\.md$/i,
  /^prisma\/schema\.prisma$/,
  /(^|\/)(middleware|middlewares)\//i,
  /(^|\/)(routes|route)\//i,
  /(^|\/)(controllers|controller)\//i,
  /(^|\/)(services|service)\//i,
  /(^|\/)(api)\//i,
  /(^|\/)(auth|security)\//i,
  /(^|\/)(models|schemas)\//i,
];

const frontendPriorityPatterns = [
  /(^|\/)(app|pages|src\/app|src\/pages)\//i,
  /(^|\/)(components|component)\//i,
  /(^|\/)(layouts|layout)\//i,
  /(^|\/)(hooks)\//i,
];

const frontendSupportPatterns = [
  /\.(css|scss|sass|less)$/i,
  /(^|\/)(styles|theme|themes)\//i,
  /(^|\/)(lib|utils|utility)\//i,
];

export function getFilePriority(path: string): number {
  const normalized = path.replace(/\\/g, "/").toLowerCase();

  // Keep tests low priority.
  if (
    normalized.includes("test") ||
    normalized.includes("spec")
  ) {
    return 3;
  }

  // Critical configuration and backend files.
  if (
    criticalPriorityPatterns.some((pattern) =>
      pattern.test(normalized)
    )
  ) {
    return 10;
  }

  // Frontend pages and components.
  if (
    frontendPriorityPatterns.some((pattern) =>
      pattern.test(normalized)
    )
  ) {
    return 9;
  }

  // Frontend supporting files.
  if (
    frontendSupportPatterns.some((pattern) =>
      pattern.test(normalized)
    )
  ) {
    return 8;
  }

  return 5;
}

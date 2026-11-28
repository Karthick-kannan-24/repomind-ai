
const priorityPatterns = [
  /^package\.json$/,
  /^tsconfig\.json$/,
  /^next\.config\./,
  /^vite\.config\./,
  /^webpack\.config\./,
  /^\.env\.example$/,
  /^dockerfile$/i,
  /^docker-compose/i,
  /^README\.md$/i,
  /^prisma\/schema\.prisma$/,
  /(^|\/)(middleware|middlewares)\//i,
  /(^|\/)(routes|route)\//i,
  /(^|\/)(controllers|controller)\//i,
  /(^|\/)(services|service)\//i,
  /(^|\/)(api)\//i,
  /(^|\/)(lib|utils|utility)\//i,
  /(^|\/)(auth|security)\//i,
  /(^|\/)(models|schemas)\//i,
  /(^|\/)(hooks)\//i,
];

export function getFilePriority(path: string): number {
  const normalized = path.replace(/\\/g, "/").toLowerCase();

  if (
    priorityPatterns.some((pattern) =>
      pattern.test(normalized)
    )
  ) {
    return 10;
  }

  if (
    normalized.includes("test") ||
    normalized.includes("spec")
  ) {
    return 3;
  }

  if (
    normalized.includes("component") ||
    normalized.includes("page")
  ) {
    return 6;
  }

  return 5;
}

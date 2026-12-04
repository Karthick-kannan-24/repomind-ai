
const frontendExtensions = [
  ".tsx",
  ".jsx",
  ".vue",
  ".svelte",
  ".html",
  ".css",
  ".scss",
  ".sass",
  ".less",
];

const frontendPathPatterns = [
  /(^|\/)(app|pages|components|component|layouts|layout|hooks|styles|ui|views|widgets|providers|contexts|features|store)\//i,
  /(^|\/)(src\/app|src\/pages)\//i,
];

export function isFrontendFile(path: string): boolean {
  const normalized = path.replace(/\\/g, "/").toLowerCase();

  return (
    frontendExtensions.some((extension) =>
      normalized.endsWith(extension),
    ) ||
    (/\.(ts|js)$/.test(normalized) &&
      frontendPathPatterns.some((pattern) =>
        pattern.test(normalized),
      ))
  );
}

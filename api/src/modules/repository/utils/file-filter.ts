
const ignoredDirectories = [
  "node_modules",
  "vendor",
  ".git",
  ".next",
  "dist",
  "build",
  "coverage",
  ".turbo",
  ".cache",
  "out",
  "target",
  "bin",
  "obj",
  "__pycache__",
  ".venv",
  "venv",
];

const ignoredFiles = [
  "package-lock.json",
  "pnpm-lock.yaml",
  "yarn.lock",
  "bun.lock",
  "bun.lockb",
  "composer.lock",
  "Cargo.lock",
  "Gemfile.lock",
  "poetry.lock",
  "Pipfile.lock",
  "go.sum",
  ".DS_Store",
];

const ignoredExtensions = [
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".ico",
  ".svg",
  ".pdf",
  ".zip",
  ".gz",
  ".mp4",
  ".mp3",
  ".woff",
  ".woff2",
  ".ttf",
  ".eot",
  ".otf",
  ".exe",
  ".dll",
  ".so",
  ".bin",
  ".class",
  ".jar",
  ".map",
];

const sensitiveFilePatterns = [
  /^\.env($|\.)/i,
  /secret/i,
  /credentials/i,
  /private[-_]?key/i,
  /\.pem$/i,
  /\.key$/i,
  /\.p12$/i,
  /\.pfx$/i,
];

const allowedExtensions = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
  ".php",
  ".py",
  ".java",
  ".go",
  ".rs",
  ".cs",
  ".rb",
  ".vue",
  ".svelte",
  ".html",
  ".css",
  ".scss",
  ".sql",
  ".graphql",
  ".gql",
  ".yaml",
  ".yml",
  ".md",
  ".mdx",
  ".sh",
  ".prisma",
  ".swift",
  ".kt",
  ".dart",
  ".xml",
  ".toml",
  ".txt",
];

const MAX_FILE_SIZE = 100 * 1024;

export function shouldIncludeFile(path: string, size?: number | null): boolean {
  const normalizedPath = path.replace(/\\/g, "/");
  const parts = normalizedPath.split("/");
  const fileName = parts.at(-1)?.toLowerCase() ?? "";
  const lowerPath = normalizedPath.toLowerCase();

  // Ignore dependency, generated and build directories
  if (
    parts.some((part) =>
      ignoredDirectories.includes(part.toLowerCase())
    )
  ) {
    return false;
  }

  // Ignore known lockfiles and system files
  if (ignoredFiles.includes(fileName)) {
    return false;
  }

  // Ignore sensitive file names
  if (
    sensitiveFilePatterns.some((pattern) => pattern.test(fileName))
  ) {
    return false;
  }

  // Ignore known binary and media files
  if (
    ignoredExtensions.some((extension) =>
      fileName.endsWith(extension)
    )
  ) {
    return false;
  }

  // Ignore oversized files
  if (size != null && size > MAX_FILE_SIZE) {
    return false;
  }

  // Include only supported source/document/config files
  return allowedExtensions.some((extension) =>
    fileName.endsWith(extension)
  );
}

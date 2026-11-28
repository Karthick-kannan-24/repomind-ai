
const secretPatterns: Array<[RegExp, string]> = [
  // Private key blocks
  [
    /-----BEGIN[A-Z ]*PRIVATE KEY-----[\s\S]*?-----END[A-Z ]*PRIVATE KEY-----/g,
    "[REDACTED_PRIVATE_KEY]",
  ],

  // GitHub tokens
  [
    /\bgh[pousr]_[A-Za-z0-9_]{20,}\b/g,
    "[REDACTED_GITHUB_TOKEN]",
  ],

  // AWS access keys
  [
    /\bAKIA[0-9A-Z]{16}\b/g,
    "[REDACTED_AWS_KEY]",
  ],

  // JWT tokens
  [
    /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]+\b/g,
    "[REDACTED_JWT]",
  ],

  // Common credential assignments
  [
    /\b(api[_-]?key|secret|password|passwd|access[_-]?token)\b(\s*[:=]\s*)(["'`])[^"'`]+?\3/gi,
    "$1$2$3[REDACTED]$3",
  ],
];

export function redactSecrets(content: string): string {
  let sanitized = content;

  for (const [pattern, replacement] of secretPatterns) {
    sanitized = sanitized.replace(pattern, replacement);
  }

  return sanitized;
}

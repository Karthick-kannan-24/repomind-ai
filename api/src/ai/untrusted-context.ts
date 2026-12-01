export interface UntrustedRepositoryFile {
  path: string;
  content: string;
}

export function formatUntrustedRepositoryFiles(
  files: UntrustedRepositoryFile[],
): string {
  return JSON.stringify(
    files.map((file) => ({
      path: file.path,
      content: file.content,
    })),
    null,
    2,
  );
}
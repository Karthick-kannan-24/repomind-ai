import { describe, expect, it } from "vitest";
import { getFilePriority } from "./file-priority.js";

describe("getFilePriority", () => {
  it("prioritizes critical configuration and backend files", () => {
    expect(getFilePriority("package.json")).toBe(10);
    expect(getFilePriority("src/routes/auth.ts")).toBe(10);
    expect(getFilePriority("src/middleware/auth.ts")).toBe(10);
  });

  it("prioritizes frontend pages and components", () => {
    expect(getFilePriority("src/app/page.tsx")).toBe(9);
    expect(getFilePriority("src/components/dashboard.tsx")).toBe(9);
    expect(getFilePriority("src/layouts/main.tsx")).toBe(9);
  });

  it("prioritizes frontend styles and utilities", () => {
    expect(getFilePriority("src/styles/globals.css")).toBe(8);
    expect(getFilePriority("src/theme/colors.ts")).toBe(8);
    expect(getFilePriority("src/lib/helpers.ts")).toBe(8);
  });

  it("gives tests lower priority", () => {
    expect(getFilePriority("src/components/page.test.tsx")).toBe(3);
  });

  it("uses default priority for other source files", () => {
    expect(getFilePriority("src/workers/processor.ts")).toBe(5);
  });

  it("handles Windows-style paths", () => {
    expect(getFilePriority("src\\components\\button.tsx")).toBe(9);
  });
});
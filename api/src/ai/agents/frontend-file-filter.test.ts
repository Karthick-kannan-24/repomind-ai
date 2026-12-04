import { describe, expect, it } from "vitest";
import { isFrontendFile } from "./frontend-file-filter.js";

describe("isFrontendFile", () => {
  it("includes common frontend extensions", () => {
    expect(isFrontendFile("src/Button.tsx")).toBe(true);
    expect(isFrontendFile("src/Button.jsx")).toBe(true);
    expect(isFrontendFile("src/App.vue")).toBe(true);
    expect(isFrontendFile("src/App.svelte")).toBe(true);
    expect(isFrontendFile("public/index.html")).toBe(true);
    expect(isFrontendFile("styles/global.css")).toBe(true);
  });

  it("includes JavaScript and TypeScript in frontend directories", () => {
    expect(isFrontendFile("src/components/button.ts")).toBe(true);
    expect(isFrontendFile("src/app/actions.ts")).toBe(true);
    expect(isFrontendFile("pages/index.js")).toBe(true);
  });

  it("excludes backend files", () => {
    expect(isFrontendFile("src/controllers/auth.ts")).toBe(false);
    expect(isFrontendFile("src/services/user.ts")).toBe(false);
    expect(isFrontendFile("src/database/schema.prisma")).toBe(false);
  });

  it("handles Windows-style paths", () => {
    expect(isFrontendFile("src\\components\\button.tsx")).toBe(true);
  });
});
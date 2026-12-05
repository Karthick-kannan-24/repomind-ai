import { describe, expect, it } from "vitest";
import {
  detectInterfaceType,
  selectInterfaceFiles,
} from "./interface-file-detector.js";

describe("interface-file-detector", () => {
  it("detects Telegram bot repositories", () => {
    const files = [
      {
        path: "src/bot.ts",
        content: `bot.command("start", (ctx) => ctx.reply("Welcome"));`,
      },
    ];

    expect(detectInterfaceType(files)).toBe("telegram");
  });

  it("detects Discord bot repositories", () => {
    const files = [
      {
        path: "src/commands/ping.ts",
        content: `interaction.reply("Pong!");`,
      },
    ];

    expect(detectInterfaceType(files)).toBe("discord");
  });

  it("detects web repositories", () => {
    const files = [
      {
        path: "src/components/button.tsx",
        content: "export function Button() {}",
      },
    ];

    expect(detectInterfaceType(files)).toBe("web");
  });

  it("returns unknown for unsupported repositories", () => {
    const files = [
      {
        path: "src/services/user.ts",
        content: "export function getUser() {}",
      },
    ];

    expect(detectInterfaceType(files)).toBe("unknown");
  });

  it("selects Telegram interface files", () => {
    const files = [
      {
        path: "src/bot.ts",
        content: `bot.command("start", (ctx) => ctx.reply("Welcome"));`,
      },
      {
        path: "src/services/user.ts",
        content: "export function getUser() {}",
      },
    ];

    const selected = selectInterfaceFiles(files, "telegram");

    expect(selected).toHaveLength(1);
    expect(selected[0].path).toBe("src/bot.ts");
  });
});
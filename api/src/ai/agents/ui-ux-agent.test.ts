
import { beforeEach, describe, expect, it, vi } from "vitest";

const { generateAI } = vi.hoisted(() => ({
  generateAI: vi.fn(),
}));

vi.mock("../ai.service.js", () => ({
  generateAI,
}));

import { runUiUxAgent } from "./ui-ux-agent.js";

describe("UI/UX Agent", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("analyzes web interface files and returns valid findings", async () => {
    generateAI.mockResolvedValue(
      JSON.stringify({
        agent: "UI/UX Agent",
        summary: "Frontend accessibility analysis completed.",
        findings: [
          {
            title: "Missing accessible name",
            severity: "medium",
            confidence: 0.95,
            category: "accessibility",
            filePath: "src/components/Button.tsx",
            evidence: '<button onClick={handleClick}>{" "}</button>',
            explanation: "The button has no accessible name.",
            remediation: "Add descriptive button text or an aria-label.",
          },
        ],
        recommendations: ["Review interactive elements for accessible names."],
      }),
    );

    const result = await runUiUxAgent({
      repositoryName: "test-repository",
      files: [
        {
          path: "src/components/Button.tsx",
          content: '<button onClick={handleClick}>{" "}</button>',
        },
        {
          path: "src/services/user.ts",
          content: "export function getUser() {}",
        },
      ],
    });

    expect(generateAI).toHaveBeenCalledTimes(1);

    const request = generateAI.mock.calls[0][0];

    expect(request.prompt).toContain("src/components/Button.tsx");
    expect(request.prompt).not.toContain("src/services/user.ts");

    expect(result.agent).toBe("UI/UX Agent");
    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].category).toBe("accessibility");
    expect(result.recommendations).toHaveLength(1);
  });

  it("removes findings referencing unavailable interface files", async () => {
    generateAI.mockResolvedValue(
      JSON.stringify({
        agent: "UI/UX Agent",
        summary: "Frontend analysis completed.",
        findings: [
          {
            title: "Missing accessible name",
            severity: "medium",
            confidence: 0.9,
            category: "accessibility",
            filePath: "src/components/Button.tsx",
            evidence: "<button>Submit</button>",
            explanation: "The button lacks an accessible name.",
            remediation: "Add an accessible name.",
          },
          {
            title: "Backend security issue",
            severity: "high",
            confidence: 0.95,
            category: "security",
            filePath: "src/services/user.ts",
            evidence: "const password = 'secret'",
            explanation: "Sensitive data is hardcoded.",
            remediation: "Use environment variables.",
          },
        ],
        recommendations: [],
      }),
    );

    const result = await runUiUxAgent({
      repositoryName: "test-repository",
      files: [
        {
          path: "src/components/Button.tsx",
          content: "<button>Submit</button>",
        },
      ],
    });

    expect(result.findings).toHaveLength(1);
    expect(result.findings[0].filePath).toBe(
      "src/components/Button.tsx",
    );
  });

  it("analyzes Telegram bot files", async () => {
    generateAI.mockResolvedValue(
      JSON.stringify({
        agent: "UI/UX Agent",
        summary: "Telegram interface analysis completed.",
        findings: [],
        recommendations: ["Improve the bot onboarding experience."],
      }),
    );

    const result = await runUiUxAgent({
      repositoryName: "telegram-bot",
      files: [
        {
          path: "src/bot.ts",
          content: `bot.command("start", (ctx) => ctx.reply("Welcome"));`,
        },
        {
          path: "src/services/user.ts",
          content: "export function getUser() {}",
        },
      ],
    });

    expect(generateAI).toHaveBeenCalledTimes(1);

    const request = generateAI.mock.calls[0][0];

    expect(request.prompt).toContain("telegram interface");
    expect(request.prompt).toContain("src/bot.ts");
    expect(request.prompt).not.toContain("src/services/user.ts");

    expect(result.agent).toBe("UI/UX Agent");
    expect(result.recommendations).toHaveLength(1);
  });

  it("rejects unsupported repositories", async () => {
    await expect(
      runUiUxAgent({
        repositoryName: "backend-only",
        files: [
          {
            path: "src/services/user.ts",
            content: "export function getUser() {}",
          },
        ],
      }),
    ).rejects.toThrow(
      "No supported interface files available for UI/UX analysis",
    );

    expect(generateAI).not.toHaveBeenCalled();
  });

  it("rejects invalid AI responses", async () => {
    generateAI.mockResolvedValue('{"agent":"UI/UX Agent"}');

    await expect(
      runUiUxAgent({
        repositoryName: "test-repository",
        files: [
          {
            path: "src/components/Button.tsx",
            content: "<button>Submit</button>",
          },
        ],
      }),
    ).rejects.toThrow("AI response validation failed");
  });
});

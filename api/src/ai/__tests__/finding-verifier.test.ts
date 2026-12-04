import { describe, expect, it } from "vitest";
import { verifyFinding } from "../finding-verifier.js";

describe("Finding Verifier", () => {
  it("marks matching source evidence as needing review", () => {
    const result = verifyFinding({
      status: "verified",
    });

    expect(result.status).toBe("needs_review");
    expect(result.reason).toContain("not been independently confirmed");
  });

  it("marks missing source evidence as unverified", () => {
    const result = verifyFinding({
      status: "evidence_not_found",
      reason: "Finding evidence does not match the source file.",
    });

    expect(result.status).toBe("unverified");
    expect(result.reason).toBe(
      "Finding evidence does not match the source file.",
    );
  });

  it("marks missing files as unverified", () => {
    const result = verifyFinding({
      status: "file_not_found",
      reason: "File not found in scanned repository.",
    });

    expect(result.status).toBe("unverified");
  });
});
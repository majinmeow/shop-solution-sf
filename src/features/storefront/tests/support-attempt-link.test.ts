import { describe, expect, it } from "vitest";
import { supportWithAttempt } from "../utils/routes";

describe("supportWithAttempt", () => {
  it("builds /account/support?reportType=failed_purchase&attemptId=... with URL-encoded attemptId", () => {
    expect(supportWithAttempt("attempt-123")).toBe(
      "/account/support?reportType=failed_purchase&attemptId=attempt-123",
    );
    expect(supportWithAttempt("O-1001/attempt 1")).toBe(
      "/account/support?reportType=failed_purchase&attemptId=O-1001%2Fattempt%201",
    );
  });
});

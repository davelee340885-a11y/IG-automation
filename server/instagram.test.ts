import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

/**
 * Instagram API 測試
 * 驗證 Access Token 是否有效
 */

function createTestContext(): TrpcContext {
  const ctx: TrpcContext = {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return ctx;
}

describe("instagram.verifyToken", () => {
  it("should verify Instagram Access Token is valid", async () => {
    const ctx = createTestContext();
    const caller = appRouter.createCaller(ctx);

    // 驗證 Access Token
    const result = await caller.instagram.verifyToken();

    expect(result).toBeDefined();
    expect(result.valid).toBe(true);
    expect(result.accountId).toBeDefined();
    expect(result.accountId).toBeTruthy();
  }, 30000); // 30 秒超時
});

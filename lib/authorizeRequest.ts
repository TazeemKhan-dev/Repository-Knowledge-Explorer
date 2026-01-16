import redis from "@/lib/redis";
import type { TokenMeta } from "@/lib/token";

export async function authorizeRequest(token: string) {
  const metaKey = `token:${token}:meta`;
  const meta = await redis.get<TokenMeta>(metaKey);

  if (!meta) {
    return { allowed: false, reason: "INVALID_TOKEN" };
  }

  if (!meta.enabled) {
    return { allowed: false, reason: "TOKEN_DISABLED" };
  }

  if (meta.quotaType === "daily") {
    const today = new Date().toISOString().slice(0, 10);
    const usageKey = `token:${token}:daily:${today}`;

    const used = Number((await redis.get(usageKey)) ?? 0);

    if (used >= meta.limit) {
      return { allowed: false, reason: "DAILY_LIMIT_EXCEEDED" };
    }

    await redis.incr(usageKey);
    return { allowed: true };
  }

  if (meta.quotaType === "lifetime") {
    const usageKey = `token:${token}:lifetime`;
    const used = Number((await redis.get(usageKey)) ?? 0);

    if (used >= meta.limit) {
      // 🔥 HARD BLOCK
      meta.enabled = false;
      await redis.set(metaKey, meta);

      return { allowed: false, reason: "LIFETIME_LIMIT_EXCEEDED" };
    }

    await redis.incr(usageKey);
    return { allowed: true };
  }

  return { allowed: false, reason: "UNKNOWN_POLICY" };
}

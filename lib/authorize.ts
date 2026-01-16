import redis from "@/lib/redis";

export async function authorizeRequest(params: {
  token: string;
  sessionId: string;
}) {
  const { token, sessionId } = params;

  const meta = await redis.get<any>(`token:${token}:meta`);
  if (!meta) return { allowed: false, reason: "INVALID_TOKEN" };
  if (!meta.enabled) return { allowed: false, reason: "TOKEN_DISABLED" };

  const today = new Date().toISOString().slice(0, 10);

  let key: string;

  if (meta.quotaScope === "session") {
    key =
      meta.resetPolicy === "daily"
        ? `quota:session:${sessionId}:${today}`
        : `quota:session:${sessionId}:lifetime`;
  } else {
    key =
      meta.resetPolicy === "daily"
        ? `quota:token:${token}:${today}`
        : `quota:token:${token}:lifetime`;
  }

  const next = await redis.incr(key);

  if (next === 1 && meta.resetPolicy === "daily") {
    const ttl =
      Math.floor(
        (new Date(today + "T23:59:59Z").getTime() - Date.now()) / 1000
      ) || 86400;
    await redis.expire(key, ttl);
  }

  if (next > meta.limit) {
    return { allowed: false, reason: "LIMIT_EXCEEDED" };
  }

  return { allowed: true, remaining: meta.limit - next };
}

import type { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

export function dateKey(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function lastSevenDateKeys() {
  const keys: string[] = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(now.getDate() - i);
    keys.push(dateKey(date));
  }

  return keys;
}

export async function getProfileForUser(ctx: QueryCtx | MutationCtx, userId: Id<"users">) {
  return await ctx.db
    .query("profiles")
    .withIndex("by_userId", (q) => q.eq("userId", userId))
    .first();
}

export async function getOrCreateTodayStats(ctx: MutationCtx, userId: Id<"users">) {
  const today = dateKey();
  const existing = await ctx.db
    .query("dailyStats")
    .withIndex("by_userId_and_dateKey", (q) =>
      q.eq("userId", userId).eq("dateKey", today),
    )
    .first();

  if (existing) {
    return existing;
  }

  const id = await ctx.db.insert("dailyStats", {
    userId,
    dateKey: today,
    earned: 0,
    used: 0,
    tasksDone: 0,
  });

  const created = await ctx.db.get(id);
  if (!created) {
    throw new Error("Gagal membuat statistik harian");
  }

  return created;
}

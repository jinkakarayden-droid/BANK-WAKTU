import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, internalQuery, mutation } from "./_generated/server";

const pushSubscriptionValidator = v.object({
  endpoint: v.string(),
  keys: v.object({
    p256dh: v.string(),
    auth: v.string(),
  }),
});

export const savePushSubscription = mutation({
  args: {
    subscription: pushSubscriptionValidator,
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Harus login dulu");
    }

    const existing = await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    const record = {
      userId,
      endpoint: args.subscription.endpoint,
      p256dh: args.subscription.keys.p256dh,
      auth: args.subscription.keys.auth,
    };

    if (existing) {
      await ctx.db.patch(existing._id, record);
      return existing._id;
    }

    return await ctx.db.insert("pushSubscriptions", record);
  },
});

export const scheduleTimerExpiryPush = mutation({
  args: {
    endsAt: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Harus login dulu");
    }

    if (args.endsAt <= Date.now() + 1000) {
      return null;
    }

    const existing = await ctx.db
      .query("timerPushSchedules")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (existing) {
      await ctx.scheduler.cancel(existing.scheduledJobId);
      await ctx.db.delete(existing._id);
    }

    const scheduledJobId: Id<"_scheduled_functions"> = await ctx.scheduler.runAt(
      args.endsAt,
      internal.timerPushActions.sendExpiryPush,
      { userId },
    );

    await ctx.db.insert("timerPushSchedules", {
      userId,
      scheduledJobId,
      endsAt: args.endsAt,
    });

    return scheduledJobId;
  },
});

export const cancelTimerExpiryPush = mutation({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return;
    }

    const existing = await ctx.db
      .query("timerPushSchedules")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .first();

    if (!existing) {
      return;
    }

    await ctx.scheduler.cancel(existing.scheduledJobId);
    await ctx.db.delete(existing._id);
  },
});

export const getPushSubscription = internalQuery({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("pushSubscriptions")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();
  },
});

export const clearSchedule = internalMutation({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("timerPushSchedules")
      .withIndex("by_userId", (q) => q.eq("userId", args.userId))
      .first();

    if (existing) {
      await ctx.db.delete(existing._id);
    }
  },
});

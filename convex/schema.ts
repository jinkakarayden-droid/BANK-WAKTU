import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  ...authTables,
  profiles: defineTable({
    userId: v.id("users"),
    name: v.string(),
    email: v.string(),
    timeBalance: v.number(),
  }).index("by_userId", ["userId"]),
  tasks: defineTable({
    userId: v.id("users"),
    name: v.string(),
    reward: v.number(),
    createdAt: v.number(),
  }).index("by_userId", ["userId"]),
  completedTasks: defineTable({
    userId: v.id("users"),
    name: v.string(),
    reward: v.number(),
    completedAt: v.number(),
    dateKey: v.optional(v.string()),
  })
    .index("by_userId", ["userId"])
    .index("by_userId_and_completedAt", ["userId", "completedAt"]),
  dailyStats: defineTable({
    userId: v.id("users"),
    dateKey: v.string(),
    earned: v.number(),
    used: v.number(),
    tasksDone: v.number(),
  }).index("by_userId_and_dateKey", ["userId", "dateKey"]),
  pushSubscriptions: defineTable({
    userId: v.id("users"),
    endpoint: v.string(),
    p256dh: v.string(),
    auth: v.string(),
  }).index("by_userId", ["userId"]),
  timerPushSchedules: defineTable({
    userId: v.id("users"),
    scheduledJobId: v.id("_scheduled_functions"),
    endsAt: v.number(),
  }).index("by_userId", ["userId"]),
});

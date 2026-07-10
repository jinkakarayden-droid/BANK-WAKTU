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
  dailyStats: defineTable({
    userId: v.id("users"),
    dateKey: v.string(),
    earned: v.number(),
    used: v.number(),
    tasksDone: v.number(),
  }).index("by_userId_and_dateKey", ["userId", "dateKey"]),
});

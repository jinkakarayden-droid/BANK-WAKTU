import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import {
  dateKey,
  getOrCreateTodayStats,
  getProfileForUser,
  lastSevenDateKeys,
} from "./helpers";

export const getDashboard = query({
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return null;
    }

    const profile = await getProfileForUser(ctx, userId);
    const tasks = await ctx.db
      .query("tasks")
      .withIndex("by_userId", (q) => q.eq("userId", userId))
      .collect();

    const dateKeys = lastSevenDateKeys();
    const dailyStats = await Promise.all(
      dateKeys.map(async (key) => {
        const stat = await ctx.db
          .query("dailyStats")
          .withIndex("by_userId_and_dateKey", (q) =>
            q.eq("userId", userId).eq("dateKey", key),
          )
          .first();

        return {
          dateKey: key,
          earned: stat?.earned ?? 0,
          used: stat?.used ?? 0,
          tasksDone: stat?.tasksDone ?? 0,
        };
      }),
    );

    const today =
      dailyStats.find((stat) => stat.dateKey === dateKey()) ?? {
        dateKey: dateKey(),
        earned: 0,
        used: 0,
        tasksDone: 0,
      };

    const completedTasks = await ctx.db
      .query("completedTasks")
      .withIndex("by_userId_and_completedAt", (q) => q.eq("userId", userId))
      .order("desc")
      .collect();

    return {
      profile,
      tasks,
      dailyStats,
      today,
      completedTasks,
    };
  },
});

export const addTask = mutation({
  args: {
    name: v.string(),
    reward: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Harus login dulu");
    }

    const name = args.name.trim();
    if (!name) {
      throw new Error("Nama tugas tidak boleh kosong");
    }

    if (args.reward <= 0) {
      throw new Error("Reward harus lebih dari 0 menit");
    }

    return await ctx.db.insert("tasks", {
      userId,
      name,
      reward: args.reward,
      createdAt: Date.now(),
    });
  },
});

export const completeTask = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Harus login dulu");
    }

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Tugas tidak ditemukan");
    }

    const profile = await getProfileForUser(ctx, userId);
    if (!profile) {
      throw new Error("Profil tidak ditemukan");
    }

    const todayStats = await getOrCreateTodayStats(ctx, userId);

    await ctx.db.patch(profile._id, {
      timeBalance: profile.timeBalance + task.reward,
    });
    await ctx.db.patch(todayStats._id, {
      earned: todayStats.earned + task.reward,
      tasksDone: todayStats.tasksDone + 1,
    });
    await ctx.db.insert("completedTasks", {
      userId,
      name: task.name,
      reward: task.reward,
      completedAt: Date.now(),
    });
    await ctx.db.delete(args.taskId);
  },
});

export const deleteTask = mutation({
  args: {
    taskId: v.id("tasks"),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Harus login dulu");
    }

    const task = await ctx.db.get(args.taskId);
    if (!task || task.userId !== userId) {
      throw new Error("Tugas tidak ditemukan");
    }

    await ctx.db.delete(args.taskId);
  },
});

export const useFreeTime = mutation({
  args: {
    minutes: v.number(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      throw new Error("Harus login dulu");
    }

    const profile = await getProfileForUser(ctx, userId);
    if (!profile) {
      throw new Error("Profil tidak ditemukan");
    }

    const usedMinutes = Math.min(Math.max(0, Math.ceil(args.minutes)), profile.timeBalance);
    if (usedMinutes <= 0) {
      return 0;
    }

    const todayStats = await getOrCreateTodayStats(ctx, userId);

    await ctx.db.patch(profile._id, {
      timeBalance: profile.timeBalance - usedMinutes,
    });
    await ctx.db.patch(todayStats._id, {
      used: todayStats.used + usedMinutes,
    });

    return usedMinutes;
  },
});

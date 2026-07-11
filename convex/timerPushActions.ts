"use node";

import webpush from "web-push";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

export const sendExpiryPush = internalAction({
  args: {
    userId: v.id("users"),
  },
  handler: async (ctx, args) => {
    const subscription = await ctx.runQuery(internal.timerPush.getPushSubscription, {
      userId: args.userId,
    });

    if (!subscription) {
      await ctx.runMutation(internal.timerPush.clearSchedule, { userId: args.userId });
      return;
    }

    const publicKey = process.env.VAPID_PUBLIC_KEY;
    const privateKey = process.env.VAPID_PRIVATE_KEY;
    const subject = process.env.VAPID_SUBJECT ?? "mailto:bank-waktu@example.com";

    if (!publicKey || !privateKey) {
      console.error("VAPID keys are not configured in Convex environment variables.");
      return;
    }

    webpush.setVapidDetails(subject, publicKey, privateKey);

    const payload = JSON.stringify({
      title: "Waktu bebas habis!",
      body: "Waktu bebas kamu sudah habis. Saldo sudah dipotong.",
      tag: "bank-waktu-timer-done",
    });

    try {
      await webpush.sendNotification(
        {
          endpoint: subscription.endpoint,
          keys: {
            p256dh: subscription.p256dh,
            auth: subscription.auth,
          },
        },
        payload,
      );
    } catch (error) {
      console.error("Failed to send timer expiry push notification", error);
    }

    await ctx.runMutation(internal.timerPush.clearSchedule, { userId: args.userId });
  },
});

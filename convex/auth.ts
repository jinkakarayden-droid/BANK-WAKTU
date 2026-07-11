import { Password } from "@convex-dev/auth/providers/Password";
import { convexAuth } from "@convex-dev/auth/server";
import type { DataModel } from "./_generated/dataModel";
import { ResendOTP } from "./ResendOTP";

const CustomPassword = Password<DataModel>({
  profile(params) {
    return {
      email: params.email as string,
      name: params.name as string,
    };
  },
  verify: ResendOTP,
});

export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [CustomPassword],
  callbacks: {
    async afterUserCreatedOrUpdated(ctx, { userId, existingUserId, profile }) {
      if (existingUserId !== null) {
        return;
      }

      const existingProfile = await ctx.db
        .query("profiles")
        .filter((q) => q.eq(q.field("userId"), userId))
        .first();

      if (existingProfile) {
        return;
      }

      await ctx.db.insert("profiles", {
        userId,
        name: (profile.name as string | undefined) ?? "",
        email: (profile.email as string | undefined) ?? "",
        timeBalance: 0,
      });
    },
  },
});

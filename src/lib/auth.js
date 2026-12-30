import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware, getOAuthState } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { client, db } from "@/lib/mongodb";

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },

  user: {
    modelName: "users",
    additionalFields: {
      role: { type: "string", defaultValue: "customer" },
      isBlocked: { type: "boolean", defaultValue: false, input: false },
      businessName: { type: "string", required: false },
      location: { type: "string", required: false },
      bio: { type: "string", required: false },
      phone: { type: "string", required: false },
      partnerName: { type: "string", required: false },
      weddingDate: { type: "string", required: false },
      weddingLocation: { type: "string", required: false },
      notifyEmail: { type: "boolean", defaultValue: true, required: false },
      notifyReminders: { type: "boolean", defaultValue: true, required: false },
      subscriptionPlan: { type: "string", defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const oauthState = await getOAuthState().catch(() => null);
          const requestedRole = user.role || oauthState?.role;
          const role = requestedRole === "vendor" ? "vendor" : "customer";
          return {
            data: {
              ...user,
              role,
              isBlocked: false,
              subscriptionPlan: "free",
            },
          };
        },
      },
      update: {
        before: async (data) => {
          if (data.role !== undefined) {
            throw new APIError("FORBIDDEN", { message: "Role cannot be changed" });
          }
          if (data.subscriptionPlan !== undefined || data.isBlocked !== undefined) {
            throw new APIError("FORBIDDEN", { message: "Account status cannot be changed here" });
          }
        },
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const password = ctx.body?.password || "";
      if (!/[a-z]/.test(password) || !/[A-Z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password needs one uppercase and one lowercase letter",
        });
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "1h",
        definePayload: ({ user }) => ({ id: user.id, email: user.email, role: user.role }),
      },
    }),
  ],
});

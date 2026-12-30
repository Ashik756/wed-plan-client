import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("wedplan");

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
      subscriptionPlan: { type: "string", defaultValue: "free", input: false },
      subscriptionExpiresAt: { type: "date", required: false, input: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // public sign up থেকে কেউ admin হতে পারবে না
        before: async (user) => {
          const role = user.role === "vendor" ? "vendor" : "customer";
          return { data: { ...user, role } };
        },
      },
      update: {
        // profile update করে role বদলানো যাবে না
        before: async (data) => {
          if (data.role !== undefined) {
            throw new APIError("FORBIDDEN", { message: "Role cannot be changed" });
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
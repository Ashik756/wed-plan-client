import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { usersCollection } from "@/lib/mongodb";

function serializeSessionUser(user) {
  const premium =
    user.subscriptionPlan === "premium" &&
    (!user.subscriptionExpiresAt ||
      new Date(user.subscriptionExpiresAt).getTime() > Date.now());
  return {
    id: user._id.toString(),
    name: user.name || "",
    email: user.email || "",
    image: user.image || null,
    role: user.role || "customer",
    isBlocked: Boolean(user.isBlocked),
    businessName: user.businessName || "",
    location: user.location || "",
    bio: user.bio || "",
    phone: user.phone || "",
    partnerName: user.partnerName || "",
    weddingDate: user.weddingDate || "",
    weddingLocation: user.weddingLocation || "",
    notifyEmail: user.notifyEmail !== false,
    notifyReminders: user.notifyReminders !== false,
    subscriptionPlan: premium ? "premium" : "free",
    subscriptionExpiresAt: user.subscriptionExpiresAt || null,
    createdAt: user.createdAt || null,
  };
}

export async function getCurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return null;

  let user = null;
  if (ObjectId.isValid(session.user.id)) {
    user = await usersCollection.findOne({ _id: new ObjectId(session.user.id) });
  }
  if (!user && session.user.email) {
    user = await usersCollection.findOne({ email: session.user.email });
  }
  if (!user) return null;

  if (
    user.subscriptionPlan === "premium" &&
    user.subscriptionExpiresAt &&
    new Date(user.subscriptionExpiresAt).getTime() <= Date.now()
  ) {
    await usersCollection.updateOne(
      { _id: user._id },
      { $set: { subscriptionPlan: "free", subscriptionExpiresAt: null, updatedAt: new Date() } }
    );
    user = { ...user, subscriptionPlan: "free", subscriptionExpiresAt: null };
  }

  return serializeSessionUser(user);
}

export async function requireUser({ next } = {}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect(next ? `/sign-in?next=${encodeURIComponent(next)}` : "/sign-in");
  }
  if (user.isBlocked) {
    redirect("/blocked");
  }
  return user;
}

export async function requireRole(role, options) {
  const user = await requireUser(options);
  if (user.role !== role) {
    redirect("/dashboard");
  }
  return user;
}

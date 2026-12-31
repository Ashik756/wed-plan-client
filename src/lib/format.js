export const CATEGORIES = [
  "Photography & Videography",
  "Wedding Venues",
  "Decoration & Florist",
  "Catering Services",
  "Makeup & Styling",
  "Wedding Fashion",
];

export const CATEGORY_IMAGES = {
  "Photography & Videography":
    "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80",
  "Wedding Venues":
    "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=900&q=80",
  "Decoration & Florist":
    "https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80",
  "Catering Services":
    "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80",
  "Makeup & Styling":
    "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=80",
  "Wedding Fashion":
    "https://images.unsplash.com/photo-1594552072238-b8a33785b261?auto=format&fit=crop&w=900&q=80",
};

export function formatCurrency(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "$0";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: value % 1 === 0 ? 0 : 2,
  }).format(value);
}

export function formatDate(value, options = {}) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...options,
  }).format(date);
}

export function formatEventDate(value) {
  if (!value) return "N/A";
  const [year, month, day] = String(value).split("-").map(Number);
  if (year && month && day) {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  }
  return formatDate(value);
}

export function formatMemberSince(value) {
  if (!value) return "N/A";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(date);
}

export function getInitials(name = "") {
  return String(name)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "W";
}

export function isPremiumUser(user) {
  if (!user || user.subscriptionPlan !== "premium") return false;
  if (!user.subscriptionExpiresAt) return true;
  return new Date(user.subscriptionExpiresAt).getTime() > Date.now();
}

export function getDashboardPath(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}

export function getProfilePath(role) {
  if (role === "admin") return "/dashboard/admin/profile";
  if (role === "vendor") return "/dashboard/vendor/profile";
  return "/dashboard/customer/profile";
}

export function bookingStatusLabel(status) {
  if (status === "accepted") return "Accepted";
  if (status === "rejected") return "Rejected";
  if (status === "cancelled") return "Cancelled";
  return "Pending";
}

export const STATUS_BADGE_CLASSES = {
  pending: "bg-[#ffe9d6] text-[#904d00]",
  accepted: "bg-[#e6f4ec] text-[#2c6a4a]",
  approved: "bg-[#e6f4ec] text-[#2c6a4a]",
  completed: "bg-[#e6f4ec] text-[#2c6a4a]",
  active: "bg-[#e6f4ec] text-[#2c6a4a]",
  rejected: "bg-[#ffedeb] text-[#a73737]",
  cancelled: "bg-[#ffedeb] text-[#a73737]",
  failed: "bg-[#ffedeb] text-[#a73737]",
  blocked: "bg-[#ffedeb] text-[#a73737]",
  inactive: "bg-muted text-muted-foreground",
  default: "bg-muted text-muted-foreground",
};

export function statusClass(status) {
  return STATUS_BADGE_CLASSES[String(status || "").toLowerCase()] || STATUS_BADGE_CLASSES.default;
}

export function formatStatusLabel(status = "") {
  const value = String(status);
  if (!value) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

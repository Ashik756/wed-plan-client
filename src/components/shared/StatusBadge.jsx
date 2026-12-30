export default function StatusBadge({ status, className = "", children }) {
  const normalized = String(status || "default").toLowerCase();
  const styles = {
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
    free: "bg-muted text-muted-foreground",
  };
  const label = children ?? (String(status || "").charAt(0).toUpperCase() + String(status || "").slice(1));
  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${
        styles[normalized] || "bg-muted text-muted-foreground"
      } ${className}`}
    >
      {label}
    </span>
  );
}

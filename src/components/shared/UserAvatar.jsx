import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/format";

export default function UserAvatar({ name = "", image = null, size = "default", className = "" }) {
  return (
    <Avatar size={size} className={className}>
      {image ? <AvatarImage src={image} alt={name || "User"} /> : null}
      <AvatarFallback>{getInitials(name)}</AvatarFallback>
    </Avatar>
  );
}

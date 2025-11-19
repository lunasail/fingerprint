import { Badge } from "./ui/badge";

interface UserStatusBadgeProps {
  banned: boolean;
}

export function UserStatusBadge({ banned }: UserStatusBadgeProps) {
  return <Badge variant={banned ? "destructive" : "outline"}>{banned ? "Banned" : "Active"}</Badge>;
}

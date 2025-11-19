import { Badge } from "./ui/badge";

interface FraudBadgeProps {
  severity: "LOW" | "MEDIUM" | "HIGH";
}

export function FraudBadge({ severity }: FraudBadgeProps) {
  const variant = severity === "HIGH" ? "destructive" : "outline";

  return <Badge variant={variant}>{severity}</Badge>;
}

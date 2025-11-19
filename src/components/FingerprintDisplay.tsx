import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface FingerprintDisplayProps {
  visitorId: string;
  confidence?: number;
  ipAddress?: string;
  createdAt?: Date;
  lastSeenAt?: Date;
}

export function FingerprintDisplay({
  visitorId,
  confidence,
  ipAddress,
  createdAt,
  lastSeenAt,
}: FingerprintDisplayProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Device Fingerprint</CardTitle>
        <CardDescription>Unique device identifier information</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium">Visitor ID</span>
          <code className="text-xs bg-muted px-2 py-1 rounded">{visitorId}</code>
        </div>
        {confidence !== undefined && (
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Confidence</span>
            <Badge variant="outline">{(confidence * 100).toFixed(1)}%</Badge>
          </div>
        )}
        {ipAddress && (
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">IP Address</span>
            <span className="text-sm text-muted-foreground">{ipAddress}</span>
          </div>
        )}
        {createdAt && (
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">First Seen</span>
            <span className="text-sm text-muted-foreground">
              {new Date(createdAt).toLocaleDateString()}
            </span>
          </div>
        )}
        {lastSeenAt && (
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Last Seen</span>
            <span className="text-sm text-muted-foreground">
              {new Date(lastSeenAt).toLocaleDateString()}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

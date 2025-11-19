import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { FraudBadge } from "@/components/FraudBadge";
import { SmartSignalsDisplay } from "@/components/SmartSignalsDisplay";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function FingerprintsPage() {
  const headersList = await headers();
  const session = await auth.api.getSession({
    headers: headersList,
  });

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: {
      fingerprints: {
        orderBy: { createdAt: "desc" },
        include: {
          fraudAlerts: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });

  if (!user) {
    redirect("/login");
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Device Fingerprints</h1>
        <p className="text-muted-foreground">
          Detailed information about all devices associated with your account
        </p>
      </div>

      {user.fingerprints.length === 0 ? (
        <Card>
          <CardContent className="py-8">
            <p className="text-center text-muted-foreground">No fingerprints found</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {user.fingerprints.map((fingerprint) => (
            <div key={fingerprint.id} className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex flex-col gap-2">
                      <CardTitle>Device Fingerprint</CardTitle>
                      <CardDescription>
                        First seen in {new Date(fingerprint.createdAt).toLocaleString()}
                      </CardDescription>
                    </div>
                    {fingerprint.fraudAlerts.length > 0 && (
                      <Badge variant="destructive">{fingerprint.fraudAlerts.length} Alert(s)</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Visitor ID</span>
                        <code className="text-xs bg-muted px-2 py-1 rounded">
                          {fingerprint.visitorId}
                        </code>
                      </div>
                      {fingerprint.ipAddress && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">IP Address</span>
                          <span className="text-sm text-muted-foreground">
                            {fingerprint.ipAddress}
                          </span>
                        </div>
                      )}
                      {fingerprint.confidence !== null && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Confidence</span>
                          <Badge variant="outline">
                            {(fingerprint.confidence * 100).toFixed(1)}%
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">First Seen</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(fingerprint.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Last Seen</span>
                        <span className="text-sm text-muted-foreground">
                          {new Date(fingerprint.lastSeenAt).toLocaleDateString()}
                        </span>
                      </div>
                      {fingerprint.requestId && (
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Request ID</span>
                          <code className="text-xs bg-muted px-2 py-1 rounded">
                            {fingerprint.requestId.substring(0, 12)}...
                          </code>
                        </div>
                      )}
                    </div>
                  </div>

                  {fingerprint.fraudAlerts.length > 0 && (
                    <div className="pt-4 border-t">
                      <h4 className="text-sm font-medium mb-3">Fraud Alerts</h4>
                      <div className="space-y-2">
                        {fingerprint.fraudAlerts.map((alert) => (
                          <div
                            key={alert.id}
                            className="flex justify-between items-start p-3 border rounded-lg"
                          >
                            <div className="space-y-1">
                              <p className="text-sm font-medium">{alert.reason}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(alert.createdAt).toLocaleString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <FraudBadge severity={alert.severity as "LOW" | "MEDIUM" | "HIGH"} />
                              {alert.resolved && (
                                <Badge variant="outline" className="text-xs">
                                  Resolved
                                </Badge>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <SmartSignalsDisplay
                suspectScore={fingerprint.suspectScore}
                smartSignals={fingerprint.smartSignals as Record<string, boolean> | null}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

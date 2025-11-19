"use client";

import { Icon } from "@iconify/react";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FraudBadge } from "@/components/FraudBadge";
import { SmartSignalsDisplay } from "@/components/SmartSignalsDisplay";
import { UserStatusBadge } from "@/components/UserStatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSession } from "@/lib/auth-client";

interface Fingerprint {
  id: string;
  visitorId: string;
  ipAddress: string | null;
  confidence: number | null;
  createdAt: string;
  lastSeenAt: string;
  requestId: string | null;
  suspectScore: number | null;
  smartSignals: Record<string, boolean> | null;
}

interface FraudAlert {
  id: string;
  reason: string;
  severity: string;
  resolved: boolean;
  createdAt: string;
}

interface UserData {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  banned: boolean;
  banReason: string | null;
  fingerprints: Fingerprint[];
  fraudAlerts: FraudAlert[];
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [banReason, setBanReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [userRole, setUserRole] = useState<string>("USER");

  const userId = params.userId as string;

  useEffect(() => {
    const fetchUserRole = async () => {
      if (session?.user?.id) {
        try {
          const response = await fetch(`/api/user/role?userId=${session.user.id}`);
          if (response.ok) {
            const data = await response.json();
            setUserRole(data.role || "USER");
          }
        } catch (error) {
          console.error("Failed to fetch user role:", error);
        }
      }
    };

    fetchUserRole();
  }, [session?.user?.id]);

  const fetchUser = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/user/${userId}`);
      if (response.ok) {
        const data = await response.json();
        setUser(data);
      } else {
        const errorData = await response.json();
        setError(errorData.error || "Failed to load user");
      }
    } catch (err) {
      console.error("Error fetching user:", err);
      setError("Failed to load user");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const handleBanUser = async () => {
    if (!user) return;

    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/ban-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          reason: banReason,
        }),
      });

      if (response.ok) {
        await fetchUser();
        setBanDialogOpen(false);
        setBanReason("");
      }
    } catch (error) {
      console.error("Error banning user:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnbanUser = async () => {
    if (!user) return;

    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/unban-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });

      if (response.ok) {
        await fetchUser();
      }
    } catch (error) {
      console.error("Error unbanning user:", error);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-8 text-muted-foreground">Loading user details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-6xl mx-auto">
        <Alert variant="destructive">
          <AlertDescription>User not found</AlertDescription>
        </Alert>
      </div>
    );
  }

  const isAdmin = userRole === "ADMIN";
  const unresolvedAlerts = user.fraudAlerts.filter((alert) => !alert.resolved);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
              <Icon icon="mdi:arrow-left" className="h-5 w-5" />
            </Button>
            <h1 className="text-3xl font-bold">User Details</h1>
          </div>
          <p className="text-muted-foreground ml-12">{user.email}</p>
        </div>
        {isAdmin && (
          <div className="flex gap-2">
            {user.banned ? (
              <Button variant="outline" onClick={handleUnbanUser} disabled={actionLoading}>
                <Icon icon="mdi:account-check" className="w-4 h-4 mr-2" />
                Unban User
              </Button>
            ) : (
              <Button
                variant="destructive"
                onClick={() => setBanDialogOpen(true)}
                disabled={actionLoading}
              >
                <Icon icon="mdi:account-cancel" className="w-4 h-4 mr-2" />
                Ban User
              </Button>
            )}
          </div>
        )}
      </div>

      {user.banned && (
        <Alert variant="destructive">
          <AlertDescription>
            This account has been banned. Reason: {user.banReason || "No reason provided"}
          </AlertDescription>
        </Alert>
      )}

      {unresolvedAlerts.length > 0 && (
        <Alert variant="destructive">
          <AlertDescription>
            This account has {unresolvedAlerts.length} unresolved fraud alert(s).
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>User account details</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Email</span>
              <span className="text-sm text-muted-foreground">{user.email}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Role</span>
              <Badge variant="outline">{user.role}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Status</span>
              <UserStatusBadge banned={user.banned} />
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Member Since</span>
              <span className="text-sm text-muted-foreground">
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Statistics</CardTitle>
            <CardDescription>Account activity summary</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total Devices</span>
              <Badge variant="outline">{user.fingerprints.length}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Total Alerts</span>
              <Badge variant={user.fraudAlerts.length > 0 ? "destructive" : "outline"}>
                {user.fraudAlerts.length}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Unresolved Alerts</span>
              <Badge variant={unresolvedAlerts.length > 0 ? "destructive" : "outline"}>
                {unresolvedAlerts.length}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Device Fingerprints</CardTitle>
          <CardDescription>All devices associated with this account</CardDescription>
        </CardHeader>
        <CardContent>
          {user.fingerprints.length === 0 ? (
            <p className="text-center py-8 text-muted-foreground">No fingerprints found</p>
          ) : (
            <div className="space-y-6">
              {user.fingerprints.map((fp) => (
                <div key={fp.id} className="space-y-4">
                  <div className="p-4 border rounded-lg space-y-3">
                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Visitor ID</span>
                          <code className="text-xs bg-muted px-2 py-1 rounded">{fp.visitorId}</code>
                        </div>
                        {fp.ipAddress && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">IP Address</span>
                            <span className="text-sm text-muted-foreground">{fp.ipAddress}</span>
                          </div>
                        )}
                        {fp.confidence !== null && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Confidence</span>
                            <Badge variant="outline">{(fp.confidence * 100).toFixed(1)}%</Badge>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">First Seen</span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(fp.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">Last Seen</span>
                          <span className="text-sm text-muted-foreground">
                            {new Date(fp.lastSeenAt).toLocaleDateString()}
                          </span>
                        </div>
                        {fp.requestId && (
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">Request ID</span>
                            <code className="text-xs bg-muted px-2 py-1 rounded">
                              {fp.requestId.substring(0, 12)}...
                            </code>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <SmartSignalsDisplay
                    suspectScore={fp.suspectScore}
                    smartSignals={fp.smartSignals}
                  />
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {user.fraudAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Fraud Alerts</CardTitle>
            <CardDescription>All security alerts for this account</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {user.fraudAlerts.map((alert) => (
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
          </CardContent>
        </Card>
      )}

      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription>
              Ban {user.email}? This will prevent them from accessing the application.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="ban-reason">Reason (optional)</Label>
            <Textarea
              id="ban-reason"
              placeholder="Enter reason for ban..."
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBanDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleBanUser} disabled={actionLoading}>
              {actionLoading ? "Banning..." : "Ban User"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

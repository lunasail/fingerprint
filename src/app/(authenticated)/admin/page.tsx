"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FraudBadge } from "@/components/FraudBadge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface User {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  banned: boolean;
  banReason: string | null;
  fingerprints: Array<{ id: string; visitorId: string }>;
  fraudAlerts: Array<{ id: string }>;
}

interface FraudAlert {
  id: string;
  reason: string;
  severity: string;
  resolved: boolean;
  createdAt: string;
  user: {
    id: string;
    email: string;
  };
  fingerprint: {
    visitorId: string;
  };
}

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [usersRes, alertsRes] = await Promise.all([
        fetch("/api/admin/users"),
        fetch("/api/admin/fraud-alerts?filter=unresolved"),
      ]);

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData);
      }

      if (alertsRes.ok) {
        const alertsData = await alertsRes.json();
        setFraudAlerts(alertsData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleResolveAlert = async (alertId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/resolve-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId }),
      });

      if (response.ok) {
        await fetchData();
      }
    } catch (error) {
      console.error("Error resolving alert:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const unresolvedAlerts = fraudAlerts;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground">Manage users and fraud alerts</p>
        </div>
        <Button variant="outline" onClick={fetchData} disabled={loading}>
          <Icon icon="mdi:refresh" className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href="/admin/users">
            <CardContent>
              <div className="flex flex-col items-start">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Users
                </CardTitle>
                <p className="text-3xl font-bold">{users.length}</p>
              </div>
            </CardContent>
          </Link>
        </Card>
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href="/admin/users">
            <CardContent>
              <div className="flex flex-col items-start">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Banned Users
                </CardTitle>
                <p className="text-3xl font-bold">{users.filter((u) => u.banned).length}</p>
              </div>
            </CardContent>
          </Link>
        </Card>
        <Card className="cursor-pointer hover:bg-muted/50 transition-colors">
          <Link href="/admin/alerts">
            <CardContent>
              <div className="flex flex-col items-start">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Active Alerts
                </CardTitle>
                <p className="text-3xl font-bold">{unresolvedAlerts.length}</p>
              </div>
            </CardContent>
          </Link>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Recent Fraud Alerts</CardTitle>
              <CardDescription>Latest unresolved fraud detection alerts</CardDescription>
            </div>
            <Button variant="outline" asChild>
              <Link href="/admin/alerts">
                View All
                <Icon icon="mdi:arrow-right" className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : unresolvedAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">No unresolved fraud alerts</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Fingerprint</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {unresolvedAlerts.slice(0, 5).map((alert) => (
                  <TableRow key={alert.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/user/${alert.user.id}`}
                        className="hover:underline transition-colors"
                      >
                        {alert.user.email}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <code className="text-xs bg-muted px-2 py-1 rounded">
                        {alert.fingerprint.visitorId.substring(0, 12)}...
                      </code>
                    </TableCell>
                    <TableCell className="max-w-xs truncate">{alert.reason}</TableCell>
                    <TableCell>
                      <FraudBadge severity={alert.severity as "LOW" | "MEDIUM" | "HIGH"} />
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(alert.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleResolveAlert(alert.id)}
                        disabled={actionLoading}
                      >
                        Resolve
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

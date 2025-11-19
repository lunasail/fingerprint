"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { parseAsStringEnum, useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { FraudBadge } from "@/components/FraudBadge";
import { Badge } from "@/components/ui/badge";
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

const filterOptions = ["unresolved", "all", "resolved"];

export default function AdminAlertsPage() {
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [filter, setFilter] = useQueryState(
    "filter",
    parseAsStringEnum(filterOptions).withDefault("unresolved")
  );

  const fetchAlerts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/fraud-alerts?filter=${filter}`);
      if (response.ok) {
        const data = await response.json();
        setFraudAlerts(data);
      }
    } catch (error) {
      console.error("Error fetching fraud alerts:", error);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const handleResolveAlert = async (alertId: string) => {
    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/resolve-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alertId }),
      });

      if (response.ok) {
        await fetchAlerts();
      }
    } catch (error) {
      console.error("Error resolving alert:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const unresolvedCount = fraudAlerts.filter((alert) => !alert.resolved).length;
  const resolvedCount = fraudAlerts.filter((alert) => alert.resolved).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Fraud Alerts</h1>
          <p className="text-muted-foreground">Monitor and manage fraud detection alerts</p>
        </div>
        <Button variant="outline" onClick={fetchAlerts} disabled={loading}>
          <Icon icon="mdi:refresh" className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent>
            <div className="flex flex-col items-start">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Alerts
              </CardTitle>
              <p className="text-3xl font-bold">{fraudAlerts.length}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex flex-col items-start">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Unresolved
              </CardTitle>
              <p className="text-3xl font-bold">{unresolvedCount}</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <div className="flex flex-col items-start">
              <CardTitle className="text-sm font-medium text-muted-foreground">Resolved</CardTitle>
              <p className="text-3xl font-bold">{resolvedCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>All Alerts</CardTitle>
              <CardDescription>Filter and manage fraud detection alerts</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                variant={filter === "unresolved" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("unresolved")}
              >
                Unresolved
              </Button>
              <Button
                variant={filter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("all")}
              >
                All
              </Button>
              <Button
                variant={filter === "resolved" ? "default" : "outline"}
                size="sm"
                onClick={() => setFilter("resolved")}
              >
                Resolved
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : fraudAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No {filter === "all" ? "" : filter} alerts found
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Fingerprint</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fraudAlerts.map((alert) => (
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
                    <TableCell>
                      {alert.resolved ? (
                        <Badge variant="outline">Resolved</Badge>
                      ) : (
                        <Badge variant="destructive">Unresolved</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(alert.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      {!alert.resolved && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleResolveAlert(alert.id)}
                          disabled={actionLoading}
                        >
                          Resolve
                        </Button>
                      )}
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

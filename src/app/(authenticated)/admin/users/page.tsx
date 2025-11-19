"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { UserStatusBadge } from "@/components/UserStatusBadge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";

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

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [banDialogOpen, setBanDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [banReason, setBanReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/users");
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleBanUser = async () => {
    if (!selectedUser) return;

    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/ban-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: selectedUser.id,
          reason: banReason,
        }),
      });

      if (response.ok) {
        await fetchUsers();
        setBanDialogOpen(false);
        setSelectedUser(null);
        setBanReason("");
      }
    } catch (error) {
      console.error("Error banning user:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnbanUser = async (userId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setActionLoading(true);
    try {
      const response = await fetch("/api/admin/unban-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      if (response.ok) {
        await fetchUsers();
      }
    } catch (error) {
      console.error("Error unbanning user:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const openBanDialog = (user: User, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedUser(user);
    setBanDialogOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">User Management</h1>
          <p className="text-muted-foreground">Manage all registered users</p>
        </div>
        <Button variant="outline" onClick={fetchUsers} disabled={loading}>
          <Icon icon="mdi:refresh" className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Users</CardTitle>
          <CardDescription>Click on a user to view detailed information</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Devices</TableHead>
                  <TableHead>Alerts</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow
                    key={user.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                  >
                    <TableCell className="font-medium">
                      <Link href={`/user/${user.id}`} className="block">
                        {user.email}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/user/${user.id}`} className="block">
                        <Badge variant="outline">{user.role}</Badge>
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/user/${user.id}`} className="block">
                        <UserStatusBadge banned={user.banned} />
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/user/${user.id}`} className="block">
                        {user.fingerprints.length}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Link href={`/user/${user.id}`} className="block">
                        {user.fraudAlerts.length > 0 && (
                          <Badge variant="destructive">{user.fraudAlerts.length}</Badge>
                        )}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      <Link href={`/user/${user.id}`} className="block">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {user.banned ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => handleUnbanUser(user.id, e)}
                          disabled={actionLoading}
                        >
                          Unban
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={(e) => openBanDialog(user, e)}
                          disabled={actionLoading}
                        >
                          Ban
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

      <Dialog open={banDialogOpen} onOpenChange={setBanDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ban User</DialogTitle>
            <DialogDescription>
              Ban {selectedUser?.email}? This will prevent them from accessing the application.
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

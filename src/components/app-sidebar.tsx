"use client";

import { Icon } from "@iconify/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { signOut, useSession } from "@/lib/auth-client";

interface NavItem {
  title: string;
  url: string;
  icon: string;
  roles?: string[];
}

const userNavItems: NavItem[] = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: "mdi:view-dashboard",
  },
  {
    title: "Fingerprints",
    url: "/fingerprints",
    icon: "mdi:fingerprint",
  },
];

const adminNavItems: NavItem[] = [
  {
    title: "Panel",
    url: "/admin",
    icon: "mdi:view-dashboard-outline",
    roles: ["ADMIN"],
  },
  {
    title: "Users",
    url: "/admin/users",
    icon: "mdi:account-group",
    roles: ["ADMIN"],
  },
  {
    title: "Alerts",
    url: "/admin/alerts",
    icon: "mdi:alert-circle",
    roles: ["ADMIN"],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [userRole, setUserRole] = useState<string>("USER");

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

  const filteredAdminNavItems = adminNavItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.includes(userRole);
  });

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/");
        },
      },
    });
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-sm bg-primary/10">
            <Icon icon="mdi:fingerprint" className="h-5 w-5 text-sidebar-primary" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold">Fingerprint Demo</span>
            <span className="text-xs text-muted-foreground">Fraud Detection</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>User</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {userNavItems.map((item) => {
                const isActive = pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive}>
                      <Link href={item.url}>
                        <Icon icon={item.icon} className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {filteredAdminNavItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredAdminNavItems.map((item) => {
                  const isActive = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton asChild isActive={isActive}>
                        <Link href={item.url}>
                          <Icon icon={item.icon} className="h-4 w-4" />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4 hover:bg-accent transition-colors transition-200">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex items-center gap-4 w-full hover:bg-muted/50 rounded-md p-2 transition-colors"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted-foreground shrink-0">
                <Icon icon="mdi:account" className="h-5 w-5 text-sidebar-primary" />
              </div>
              <div className="flex flex-col overflow-hidden flex-1 text-left">
                <span className="truncate text-sm font-medium">{session?.user?.email}</span>
                <div className="flex items-center gap-1">
                  <Badge variant={userRole === "ADMIN" ? "default" : "outline"} className="text-xs">
                    {userRole}
                  </Badge>
                </div>
              </div>
              <Icon icon="mdi:chevron-up" className="h-4 w-4 shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={`/user/${session?.user?.id}`} className="cursor-pointer">
                <Icon icon="mdi:account-circle" className="h-4 w-4 mr-2" />
                View Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer text-destructive">
              <Icon icon="mdi:logout" className="h-4 w-4 mr-2" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

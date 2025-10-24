'use client';

import { Home, Building2, Users, Settings, TrendingUp, FileText, HelpCircle, ChevronLeft, ChevronRight, Plus, LogOut, Star, MessageSquare, Calendar, BarChart3 } from "lucide-react";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface MenuItem {
  icon: any;
  label: string;
  href: string;
  badge?: string;
  roles?: string[];
}

export function AppSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Role-based menu items
  const getMenuItems = (): MenuItem[] => {
    const baseItems: MenuItem[] = [
      { icon: Home, label: "Home", href: "/" },
      { icon: Building2, label: "Properties", href: "/properties", badge: "6" },
      { icon: Users, label: "Agents", href: "/agents" },
    ];

    const agentItems: MenuItem[] = [
      { icon: Plus, label: "Add Property", href: "/properties/add", roles: ["agent", "admin"] },
      { icon: Star, label: "My Properties", href: "/properties/my", roles: ["agent", "admin"] },
      { icon: MessageSquare, label: "Messages", href: "/messages", roles: ["agent", "admin"] },
      { icon: Calendar, label: "Appointments", href: "/appointments", roles: ["agent", "admin"] },
    ];

    const adminItems: MenuItem[] = [
      { icon: BarChart3, label: "Admin Dashboard", href: "/admin", roles: ["admin"] },
    ];

    const userItems: MenuItem[] = [
      { icon: Star, label: "Favorites", href: "/favorites", roles: ["user"] },
      { icon: Calendar, label: "My Appointments", href: "/my-appointments", roles: ["user"] },
    ];

    const commonItems: MenuItem[] = [
      { icon: Settings, label: "Settings", href: "/settings" },
      { icon: HelpCircle, label: "Help", href: "/help" },
      { icon: MessageSquare, label: "Support", href: "/support" },
    ];

    let allItems = [...baseItems];

    if (user) {
      if (user.role === 'agent' || user.role === 'admin') {
        allItems = [...allItems, ...agentItems];
      }
      if (user.role === 'admin') {
        allItems = [...allItems, ...adminItems];
      }
      if (user.role === 'user') {
        allItems = [...allItems, ...userItems];
      }
    }

    allItems = [...allItems, ...commonItems];

    // Filter items based on user role
    return allItems.filter(item => !item.roles || item.roles.includes(user?.role || 'guest'));
  };

  const menuItems = getMenuItems();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const getUserInitials = () => {
    if (!user) return 'G';
    return user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className={cn(
      "relative bg-card border-r transition-all duration-300 ease-in-out",
      collapsed ? "w-16" : "w-64"
    )}>
      {/* Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        className="absolute -right-3 top-6 z-50 h-6 w-6 rounded-full border bg-background shadow-md"
        onClick={() => setCollapsed(!collapsed)}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </Button>

      <div className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="p-4 border-b">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0">
              <Building2 className="w-5 h-5 text-primary-foreground" />
            </div>
            {!collapsed && (
              <div>
                <h2 className="font-bold text-lg">SmartDalaliTZ</h2>
                <p className="text-xs text-muted-foreground">Real Estate Platform</p>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            
            return (
              <Link key={item.label} href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-10",
                    collapsed && "justify-center px-2"
                  )}
                >
                  <Icon className="h-4 w-4 flex-shrink-0" />
                  {!collapsed && (
                    <>
                      <span className="flex-1 text-left">{item.label}</span>
                      {item.badge && (
                        <Badge variant="secondary" className="ml-auto">
                          {item.badge}
                        </Badge>
                      )}
                    </>
                  )}
                </Button>
              </Link>
            );
          })}
        </nav>

        {/* User Section */}
        <div className="p-4 border-t">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className={cn(
                    "w-full justify-start gap-3 h-auto p-2",
                    collapsed && "justify-center"
                  )}
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={user.avatar} />
                    <AvatarFallback className="text-xs">
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                  {!collapsed && (
                    <div className="flex-1 min-w-0 text-left">
                      <p className="text-sm font-medium truncate">{user.name}</p>
                      <p className="text-xs text-muted-foreground truncate capitalize">{user.role}</p>
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    Profile Settings
                  </Link>
                </DropdownMenuItem>
                {user.role === 'agent' && (
                  <DropdownMenuItem asChild>
                    <Link href="/dashboard" className="cursor-pointer">
                      <TrendingUp className="mr-2 h-4 w-4" />
                      Agent Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                {user.role === 'admin' && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">
                      <BarChart3 className="mr-2 h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="space-y-2">
              <Link href="/login">
                <Button variant="outline" className="w-full" size={collapsed ? "icon" : "default"}>
                  {collapsed ? "L" : "Login"}
                </Button>
              </Link>
              {!collapsed && (
                <Link href="/signup">
                  <Button className="w-full" variant="default">
                    Sign Up
                  </Button>
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
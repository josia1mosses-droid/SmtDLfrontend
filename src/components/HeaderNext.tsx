'use client';

import { Home, Building2, LayoutDashboard, Shield, Moon, Sun, Globe, LogOut, User, Plus } from "lucide-react";
import { Button } from "./ui/button";
import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { useAuth } from "@/contexts/AuthContext";
import { useTranslation } from "@/contexts/TranslationContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function Header() {
  const [mounted, setMounted] = useState(false);
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const { t, language, changeLanguage } = useTranslation();
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  // 🔴 FIXED: Safely access user.name with a fallback.
  const getUserInitials = () => {
    if (!user) return 'G';
    
    // Use user.name, or fallback to user.username, or finally to 'U' (for Unknown)
    const nameSource = user.name ?? user.username ?? 'Unknown';

    return nameSource
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleLanguageChange = (lang: string) => {
    changeLanguage(lang as any);
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-card/80 backdrop-blur-sm">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Building2 className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            SmartDalaliTZ
          </span>
        </Link>

        <nav className="flex items-center gap-2 md:gap-4">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <Home className="w-4 h-4" />
              <span className="hidden sm:inline" suppressHydrationWarning>{t('nav.home')}</span>
            </Button>
          </Link>
          
          <Link href="/properties">
            <Button variant="ghost" size="sm" className="gap-2">
              <Building2 className="w-4 h-4" />
              <span className="hidden sm:inline" suppressHydrationWarning>{t('nav.properties')}</span>
            </Button>
          </Link>

          {user?.role === 'agent' && (
            <Link href="/agent/dashboard">
              <Button variant="ghost" size="sm" className="gap-2">
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline" suppressHydrationWarning>{t('nav.dashboard')}</span>
              </Button>
            </Link>
          )}

          {user?.role === 'admin' && (
            <Link href="/analytics">
              <Button variant="ghost" size="sm" className="gap-2">
                <Shield className="w-4 h-4" />
                <span className="hidden sm:inline" suppressHydrationWarning>{t('nav.analytics')}</span>
              </Button>
            </Link>
          )}

          {user?.role === 'agent' && (
            <Link href="/properties/add">
              <Button variant="ghost" size="sm" className="gap-2">
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">{t('properties.addProperty')}</span>
              </Button>
            </Link>
          )}

          <Button variant="ghost" size="icon" onClick={toggleTheme}>
            {mounted && theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon">
                <Globe className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-popover">
              <DropdownMenuItem 
                onClick={() => handleLanguageChange('en')}
                className={language === 'en' ? 'bg-accent' : ''}
              >
                English
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => handleLanguageChange('sw')}
                className={language === 'sw' ? 'bg-accent' : ''}
              >
                Kiswahili
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    {/* Note: user.avatar and user.name in alt text should also be treated with caution, 
                       but the name fallback is handled in getUserInitials now. */}
                    <AvatarImage src={user.avatar} alt={user.name ?? user.username ?? 'User'} />
                    <AvatarFallback>
                      {getUserInitials()}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    {/* Also using fallback for display name in the dropdown */}
                    <p className="font-medium">{user.name ?? user.username ?? 'Unknown User'}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {user.email}
                    </p>
                    <p className="text-xs text-muted-foreground capitalize">
                      {user.role}
                    </p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="flex items-center gap-2">
                    <User className="mr-2 h-4 w-4" />
                    <span suppressHydrationWarning>{t('nav.profile')}</span>
                  </Link>
                </DropdownMenuItem>
                {user.role === 'agent' && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link href="/properties/my" className="flex items-center gap-2">
                        <Building2 className="mr-2 h-4 w-4" />
                        <span>{t('properties.myProperties')}</span>
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/messages" className="flex items-center gap-2">
                        <LayoutDashboard className="mr-2 h-4 w-4" />
                        <span suppressHydrationWarning>{t('nav.messages')}</span>
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                {user.role === 'user' && (
                  <DropdownMenuItem asChild>
                    <Link href="/favorites" className="flex items-center gap-2">
                      <LayoutDashboard className="mr-2 h-4 w-4" />
                      <span suppressHydrationWarning>{t('nav.favorites')}</span>
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="flex items-center gap-2">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span suppressHydrationWarning>{t('nav.logout')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login">
                <Button variant="outline" size="sm" suppressHydrationWarning>{t('nav.login')}</Button>
              </Link>
              <Link href="/signup">
                <Button size="sm" suppressHydrationWarning>{t('nav.signup')}</Button>
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
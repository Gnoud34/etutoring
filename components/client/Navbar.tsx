"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type React from "react";
import { useEffect, useState, useMemo } from "react";
import {
  BookOpen,
  Calendar,
  FileText,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Settings,
  Sun,
  User as UserIcon,
  UserCheck,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";

const baseNavItems = [
  {
    href: "/",
    label: "Home",
    icon: LayoutDashboard,
    roles: ["ADMIN", "TUTOR", "STUDENT"],
  },
  {
    href: "/students",
    label: "Students",
    icon: Users,
    roles: ["ADMIN", "TUTOR"],
  },
  { href: "/tutors", label: "Tutors", icon: UserCheck, roles: ["ADMIN"] },
  {
    href: "/schedules",
    label: "Schedules",
    icon: Calendar,
    roles: ["ADMIN", "TUTOR", "STUDENT"],
  },
  {
    href: "/documents",
    label: "Documents",
    icon: FileText,
    roles: ["ADMIN", "TUTOR", "STUDENT"],
  }, // No sublinks needed
  {
    href: "/blogs",
    label: "Blogs",
    icon: BookOpen,
    roles: ["ADMIN", "TUTOR", "STUDENT"],
  }, // No sublinks needed
  {
    href: "/chat",
    label: "Chat",
    icon: MessageSquare,
    roles: ["ADMIN", "TUTOR", "STUDENT"],
  },
];

type User = {
  id?: string;
  username?: string;
  email: string;
  role: string;
  avatarUrl?: string;
  fullName?: string;
};

const getInitials = (name?: string) => {
  return (
    name
      ?.split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "??"
  );
};

export default function Navbar() {
  const pathname = usePathname();
  const { setTheme, resolvedTheme } = useTheme();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function fetchUser() {
      setIsLoadingUser(true);
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const userData = await res.json();
          if (userData?.email) {
            setUser({
              ...userData,
              fullName: userData.fullName || userData.username || "User",
            });
          } else {
            setUser(null);
          }
        } else {
          setUser(null);
        }
      } catch  {
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    }
    fetchUser();
  }, []);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout request error:", error);
    } finally {
      setUser(null);
      window.location.href = "/login";
    }
  };

  const userRole = user?.role;

  const visibleNavItems = useMemo(() => {
    if (!userRole) return [];
    return baseNavItems.filter((item) => item.roles.includes(userRole));
  }, [userRole]);

  const MobileNavLink = ({
    href,
    children,
    className,
  }: {
    href: string;
    children: React.ReactNode;
    className?: string;
  }) => (
    <SheetClose asChild>
      <Link
        href={href}
        className={cn(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          pathname === href
            ? "bg-muted text-primary font-semibold"
            : "text-muted-foreground hover:bg-muted/50 hover:text-primary",
          className
        )}
      >
        {children}
      </Link>
    </SheetClose>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-14 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 md:gap-4">
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[260px] p-0 flex flex-col">
                <SheetHeader className="border-b border-border p-4">
                  <SheetTitle className="text-left">
                    <Link href="/" className="inline-block">
                      <div className="relative h-8 w-20">
                        <Image
                          src="https://supabase.digii.vn/storage/v1/object/public/image/logo/logo.png"
                          alt="Logo"
                          fill
                          sizes="80px"
                          className="object-contain dark:hidden"
                          priority
                        />
                        <Image
                          src="https://supabase.digii.vn/storage/v1/object/public/image/logo/logo-white.png"
                          alt="Logo"
                          fill
                          sizes="80px"
                          className="hidden object-contain dark:block"
                          priority
                        />
                      </div>
                    </Link>
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col gap-1 p-2 flex-grow">
                  {visibleNavItems.map((item) => (
                    <MobileNavLink key={`mobile-${item.href}`} href={item.href}>
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </MobileNavLink>
                  ))}
                </nav>
                <SheetFooter className="p-4 mt-auto border-t border-border">
                  {isLoadingUser ? (
                    <Skeleton className="h-9 w-full rounded-md" />
                  ) : user ? (
                    <div className="flex flex-col gap-1 w-full">
                      <MobileNavLink href="/profile">
                        <UserIcon className="mr-2 h-4 w-4" /> Profile
                      </MobileNavLink>
                      <MobileNavLink href="/settings">
                        <Settings className="mr-2 h-4 w-4" /> Settings
                      </MobileNavLink>
                      <SheetClose asChild>
                        <Button
                          variant="ghost"
                          onClick={handleLogout}
                          disabled={isLoggingOut}
                          className="w-full h-auto justify-start text-sm text-destructive hover:text-destructive px-3 py-2"
                        >
                          {isLoggingOut ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          ) : (
                            <LogOut className="mr-2 h-4 w-4" />
                          )}
                          <span>
                            {isLoggingOut ? "Logging out..." : "Logout"}
                          </span>
                        </Button>
                      </SheetClose>
                    </div>
                  ) : (
                    <SheetClose asChild>
                      <Button
                        className="w-full"
                        variant="outline"
                        onClick={() => router.push("/login")}
                      >
                        Login
                      </Button>
                    </SheetClose>
                  )}
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>

          <Link href="/" className="flex items-center shrink-0">
            <div className="relative h-8 w-20">
              <Image
                src="/logo.png"
                alt="Logo"
                fill
                sizes="80px"
                className="object-contain dark:hidden"
                priority
              />
              <Image
                src="/logo-white.png"
                alt="Logo"
                fill
                sizes="80px"
                className="hidden object-contain dark:block"
                priority
              />
            </div>
          </Link>

          <nav className="hidden lg:flex">
            <NavigationMenu>
              <NavigationMenuList className="gap-1">
                {visibleNavItems.map((item) => (
                  <NavigationMenuItem key={item.href}>
                    <Link href={item.href} legacyBehavior passHref>
                      <NavigationMenuLink
                        active={pathname === item.href}
                        className={cn(
                          navigationMenuTriggerStyle(),
                          "h-9 gap-1.5 px-3 py-2 text-sm"
                        )}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </NavigationMenuLink>
                    </Link>
                  </NavigationMenuItem>
                ))}
              </NavigationMenuList>
            </NavigationMenu>
          </nav>
        </div>

        <div className="flex items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-2">
            {!mounted ? (
              <div className="flex items-center justify-center gap-2 h-6 w-[76px]">
                <Skeleton className="h-5 w-5" />
                <Skeleton className="h-5 w-9 rounded-full" />
              </div>
            ) : (
              <>
                {resolvedTheme === "dark" ? (
                  <Moon
                    className="h-5 w-5 text-foreground"
                    aria-hidden="true"
                  />
                ) : (
                  <Sun className="h-5 w-5 text-orange-500" aria-hidden="true" />
                )}
                <Switch
                  id="theme-switch"
                  checked={resolvedTheme === "dark"}
                  onCheckedChange={(checked) =>
                    setTheme(checked ? "dark" : "light")
                  }
                  aria-label="Toggle theme"
                />
              </>
            )}
          </div>

          <div className="flex items-center">
            {isLoadingUser ? (
              <Skeleton className="h-8 w-8 rounded-full" />
            ) : user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    className="relative h-8 w-8 rounded-full p-0"
                  >
                    <Avatar className="h-8 w-8 border">
                      <AvatarImage
                        src={user.avatarUrl || undefined}
                        alt={user.fullName || user.email}
                      />
                      <AvatarFallback>
                        {getInitials(user.fullName)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none truncate">
                        {user.fullName || user.username || "User"}
                        {user.role && (
                          <span className="ml-1 text-xs font-bold text-muted-foreground">
                            ({user.role})
                          </span>
                        )}
                      </p>
                      <p className="text-xs leading-none text-muted-foreground truncate">
                        {user.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link href="/profile">
                        <UserIcon className="mr-2 h-4 w-4" />
                        Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link href="/settings">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                    className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                  >
                    {isLoggingOut ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <LogOut className="mr-2 h-4 w-4" />
                    )}
                    <span>{isLoggingOut ? "Logging out..." : "Logout"}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                className="hidden sm:flex"
                variant="outline"
                size="sm"
                onClick={() => router.push("/login")}
              >
                Login
              </Button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

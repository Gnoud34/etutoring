"use client";

import { useTheme } from "next-themes";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Calendar, FileCheck, FileText, GraduationCap, LayoutDashboard, Menu, MessageSquare, Moon, Sun, UserCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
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
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const navItems = [
    {
      href: "/",
      label: "Home",
      icon: LayoutDashboard,
    },
    {
      href: "/students",
      label: "Students",
      icon: Users, // Icon nhóm người, phù hợp với sinh viên
    },
    {
      href: "/tutors",
      label: "Tutors",
      icon: UserCheck, // Icon người có dấu check, biểu thị giáo viên
    },
    {
      href: "/classes",
      label: "Classes",
      icon: GraduationCap, // Icon nón tốt nghiệp, phù hợp với lớp học
    },
    {
      href: "/courses",
      label: "Courses",
      icon: BookOpen, // Icon quyển sách mở, đại diện cho khóa học
    },
    {
      href: "/assignments",
      label: "Assignments",
      icon: FileText, // Icon file văn bản, phù hợp với bài tập
    },
    {
      href: "/submissions",
      label: "Submissions",
      icon: FileCheck, // Icon file có dấu check, đại diện cho bài nộp
    },
    {
      href: "/schedules",
      label: "Schedules",
      icon: Calendar, // Icon lịch, phù hợp với lịch học
    },
    {
      href: "/messages",
      label: "Messages",
      icon: MessageSquare, // Icon tin nhắn, phù hợp với phần nhắn tin
    },
  ];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <Sheet>
          <SheetTrigger asChild className="lg:hidden">
            <Button variant="ghost" size="icon" className="mr-2">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[240px] p-0">
            <SheetHeader className="border-b p-4">
              <SheetTitle className="flex items-center gap-2">
                <div className="relative h-6 w-16">
                  <Image
                    src="/logo.png"
                    alt="Logo"
                    fill
                    className="object-contain dark:hidden"
                    priority
                  />
                  <Image
                    src="/logo-white.png"
                    alt="Logo"
                    fill
                    className="hidden object-contain dark:block"
                    priority
                  />
                </div>
              </SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 p-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <SheetClose asChild key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors",
                        pathname === item.href
                          ? "bg-secondary text-secondary-foreground"
                          : "hover:bg-secondary/50"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </Link>
                  </SheetClose>
                );
              })}
            </nav>
          </SheetContent>
        </Sheet>

        <Link href="/" className="mr-6">
          <div className="relative h-8 w-20">
            <Image
              src="/logo.png"
              alt="Logo"
              fill
              className="object-contain dark:hidden"
              priority
            />
            <Image
              src="/logo-white.png"
              alt="Logo"
              fill
              className="hidden object-contain dark:block"
              priority
            />
          </div>
        </Link>

        <NavigationMenu className="hidden lg:flex">
          <NavigationMenuList>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavigationMenuItem key={item.href}>
                  <Link href={item.href} legacyBehavior passHref>
                    <NavigationMenuLink
                      className={cn(
                        navigationMenuTriggerStyle(),
                        "gap-2",
                        pathname === item.href &&
                          "bg-secondary text-secondary-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            <span className="sr-only">Toggle theme</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="p-0 h-8 w-8 rounded-full">
                <Avatar>
                  <AvatarImage src="https://github.com/shadcn.png" alt="User avatar" />
                  <AvatarFallback>UN</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Profiles</DropdownMenuItem>
              <DropdownMenuItem>Settings</DropdownMenuItem>
              
              <DropdownMenuItem className="text-destructive">
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Slash } from "lucide-react"; // Import icon Slash
import { cn } from "@/lib/utils";

function formatBreadcrumbLabel(segment: string): string {
  if (!segment) return "";
  try {
    const decodedSegment = decodeURIComponent(segment);
    return (
      decodedSegment.charAt(0).toUpperCase() +
      decodedSegment.slice(1).replace(/-/g, " ")
    );
  } catch  {
    return (
      segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ")
    );
  }
}

export function BreadCrumb({ className }: { className?: string }) {
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter((segment) => segment);

  const breadcrumbItems = React.useMemo(() => {
    const items = [{ href: "/", label: "Home" }];
    let currentPath = "";
    pathSegments.forEach((segment) => {
      currentPath += `/${segment}`;
      const label = formatBreadcrumbLabel(segment);
      items.push({ href: currentPath, label: label });
    });
    return items;
  }, [pathname]);

  const currentPage = breadcrumbItems[breadcrumbItems.length - 1];

  return (
    <div className={cn( className)}>
      {currentPage && (
        <h1 className="text-xl font-semibold tracking-tight text-primary dark:text-white">
          {currentPage.label}
        </h1>
      )}
      <Breadcrumb className="text-sm text-muted-foreground">
        <BreadcrumbList>
          {breadcrumbItems.map((item, index) => (
            <React.Fragment key={item.href}>
              <BreadcrumbItem>
                {index === breadcrumbItems.length - 1 ? (
                  <BreadcrumbPage className="truncate max-w-40 md:max-w-none">
                    {item.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink
                    asChild
                    className="transition-colors hover:text-primary dark:hover:text-white"
                  >
                    <Link href={item.href}>{item.label}</Link>
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {index < breadcrumbItems.length - 1 && (
                <BreadcrumbSeparator>
                  <Slash className="h-3 w-3" />
                </BreadcrumbSeparator>
              )}
            </React.Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
}

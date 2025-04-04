// app/documents/page.tsx
"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader,  } from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { TooltipProvider } from "@/components/ui/tooltip";

import DocumentTable from "@/components/client/Document-Table";

export default function DocumentsPage() {

  return (
    <TooltipProvider delayDuration={100}>
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <h1 className="text-2xl lg:text-3xl font-semibold">
            Documents
          </h1>
          <Button asChild>
            <Link href="/documents/upload">
              <PlusCircle className="mr-2 h-4 w-4" /> Upload documents
            </Link>
          </Button>
        </div>

        <Card className="shadow-md">
          <CardHeader>
          </CardHeader>
          <CardContent>
            <DocumentTable />
          </CardContent>
        </Card>

      </div>
    </TooltipProvider>
  );
}

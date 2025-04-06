
import Navbar from "@/components/client/Navbar";
import Footer from "@/components/client/Footer";
import { ThemeProvider } from "@/components/client/Theme-Provider";
import { ChatProvider } from '@/components/chat/ChatProvider';
import { Toaster } from "@/components/ui/sonner";
import React from "react";
import { BreadCrumb } from "@/components/client/Breadcrumb";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ChatProvider>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <div className="flex flex-col min-h-screen">
            <Navbar /> 
            <div className= "container mx-auto px-4 sm:px-4 lg:px-4 py-3">
                <BreadCrumb />
            </div>
            <main className="flex-grow">{children}</main> 
            <Footer /> 
          </div>
          <Toaster richColors position="bottom-right" /> 
        </ThemeProvider>
    </ChatProvider>
  );
}
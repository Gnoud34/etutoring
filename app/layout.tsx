import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Footer from "@/components/client/Footer"; // Đảm bảo đường dẫn đúng
import { ThemeProvider } from "@/components/client/Theme-Provider"; // Đảm bảo đường dẫn đúng
import Navbar from "@/components/client/Navbar"; // Đảm bảo đường dẫn đúng
import { ChatProvider } from '@/components/chat/ChatProvider'; // Đường dẫn này quan trọng

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Etutoring | digii.vn",
  description: "Etutoring system | Powered by digii.vn",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} antialiased`}>
        <ChatProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
          >
            <div className="flex flex-col min-h-screen">
              <Navbar />
              <main className="flex-grow">{children}</main>
              <Footer />
            </div>
          </ThemeProvider>
        </ChatProvider>
      </body>
    </html>
  );
}
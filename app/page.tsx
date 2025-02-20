// Test dark mode toggle
// TODO: Add dark mode toggle to the header
"use client"

import { Button } from "@/components/ui/button";
// import Image from "next/image";
import { Moon, Sun} from "lucide-react";
import { useTheme } from "next-themes";

export default function Home() {

  const { theme, setTheme } = useTheme();

  return (
    <div>
      <p>Coming Soon!</p>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      >
        <Moon className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Sun className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>
    </div>
  );
}

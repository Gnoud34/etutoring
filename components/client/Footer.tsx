"use client";
export default function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="py-2 text-center text-balance text-muted-foreground bg-muted">
      <p>Copyright © {currentYear} TutorPro | Made with ♡ by digii.vn</p>
    </footer>
  );
}

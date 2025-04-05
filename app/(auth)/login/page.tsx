import { LoginForm } from "@/components/login-form";
import Link from "next/link";
import Image from "next/image";

export default function LoginPage() {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      <div className="flex flex-col gap-4 p-6 md:p-10">
        <div className="flex justify-center gap-2 md:justify-start">
          <Link href="/" className="inline-block">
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
        </div>
        <div className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-xs">
            <LoginForm />
          </div>
        </div>
      </div>
      <div className="relative hidden bg-muted lg:block">
        <Image
          src="https://supabase.digii.vn/storage/v1/object/public/image/halan.jpg"
          alt="Halan"
          className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
          width={1000}
          height={1000}
          priority
        />
      </div>
    </div>
  );
}

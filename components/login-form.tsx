'use client' // Đánh dấu đây là Client Component

import { useState } from 'react';
import { useRouter } from 'next/navigation'; 
import { cn } from "@/lib/utils"; 
import { Button } from "@/components/ui/button"; 
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type LoginFormProps = React.ComponentPropsWithoutRef<"form">

export function LoginForm({ className, ...props }: LoginFormProps) {
  // State cho input và thông báo lỗi
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false); 

  const router = useRouter(); 

  // Hàm xử lý khi submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); 
    setError(''); 
    setIsLoading(true); 

    try {
      // Gọi API login đã tạo
      const response = await fetch('/api/auth/login', { 
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ identifier, password }),
      });

      // Kiểm tra response từ API
      if (response.ok) {
        // Đăng nhập thành công
        console.log('Login successful');
        router.push('/'); 
        router.refresh(); 
      } else {
        const data = await response.json();
        setError(data.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('Đã xảy ra lỗi trong quá trình đăng nhập.');
    } finally {
      setIsLoading(false); 
    }
  };

  // Render form
  return (
    <form onSubmit={handleSubmit} className={cn("flex flex-col gap-6", className)} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Đăng nhập tài khoản</h1>
        <p className="text-balance text-sm text-muted-foreground">
          Nhập tên đăng nhập hoặc email để tiếp tục
        </p>
      </div>
      <div className="grid gap-6">
        <div className="grid gap-2">
          <Label htmlFor="identifier">Tên đăng nhập hoặc Email</Label>
          <Input
            id="identifier"
            type="text"
            placeholder="ví dụ: user1 hoặc example@mail.com"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Mật khẩu</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required 
            disabled={isLoading}
          />
        </div>
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? 'Đang xử lý...' : 'Đăng nhập'}
        </Button>
      </div>
      <div className="text-center text-sm">
        Chưa có tài khoản?{" "}
        <a href="/register" className="underline underline-offset-4">
          Đăng ký
        </a>
      </div>
    </form>
  );
}
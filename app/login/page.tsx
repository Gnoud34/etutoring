// import OTPLogin from '@/components/auth/OTPLogin'

// export default function LoginPage() {
//   return (
//     <div>
//       <h1>Đăng Nhập</h1>
//       <OTPLogin />
//     </div>
//   )
// }
'use client';

import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Đăng nhập
          </h2>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
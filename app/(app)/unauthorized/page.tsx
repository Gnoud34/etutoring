import Link from 'next/link';

export default function Unauthorized() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-3xl font-bold mb-4">Không có quyền truy cập</h1>
      <p className="mb-6">Bạn không có quyền để truy cập trang này.</p>
      <Link href="/" className="text-blue-500 hover:underline">
        Quay lại trang chủ
      </Link>
    </div>
  );
}
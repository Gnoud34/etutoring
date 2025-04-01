'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Calendar } from '@/components/ui/calendar';

interface Student {
  id: string;
  studentId: string;
  fullName: string;
  email: string;
}

interface Tutor {
  fullName: string;
  email: string;
  gender: string | null;
  dateOfBirth: string | null;
  phoneNumber: string | null;
  address: string | null;
  avatarUrl: string | null;

}

export default function TutorDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [tutor, setTutor] = useState<Tutor | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTutor() {
      if (!id) return;
      try {
        const response = await fetch(`/api/tutors/${id}`);
        if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
        const data = await response.json();
        setTutor(data);
      } catch (error) {
        console.error('Failed to load tutor info', error);
      } finally {
        setLoading(false);
      }
    }
    fetchTutor();
  }, [id]);
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Skeleton className="w-96 h-96 rounded-lg" />
      </div>
    );
  }

  if (!tutor) {
    return <div className="text-center text-red-500">Tutor not found</div>;
  }

  return (
    <div className="flex flex-col min-h-screen p-6 bg-gray-100 dark:bg-gray-900">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Phần 1: Thông tin học sinh */}
        <Card className="bg-white dark:bg-gray-800 shadow-lg">
          <CardHeader className="flex flex-col items-center">
            <Avatar className="w-24 h-24">
              <AvatarImage src={tutor.avatarUrl || '/default-avatar.png'} alt={tutor.fullName} />
              <AvatarFallback>{tutor.fullName.charAt(0)}</AvatarFallback>
            </Avatar>
            <CardTitle className="text-xl mt-4">{tutor.fullName}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-gray-600 dark:text-gray-300">
            <p><strong>Email:</strong> {tutor.email || 'Không có'}</p>
            <p><strong>Giới tính:</strong> {tutor.gender || 'Không có'}</p>
            <p><strong>Ngày sinh:</strong> {tutor.dateOfBirth || 'Không có'}</p>
            <p><strong>Số điện thoại:</strong> {tutor.phoneNumber || 'Không có'}</p>
            <p><strong>Địa chỉ:</strong> {tutor.address || 'Không có'}</p>
          </CardContent>
        </Card>

        {/* Phần 2: Dashboard nhỏ */}
        <Card className="bg-white dark:bg-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle>Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 dark:text-gray-300">Thông tin tổng quan về giáo viên sẽ được hiển thị ở đây.</p>
          </CardContent>
        </Card>
      </div>

      {/* Phần 3: Lịch học */}
      <div className="mt-6">
        <Card className="bg-white dark:bg-gray-800 shadow-lg">
          <CardHeader>
            <CardTitle>Lịch học</CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar className="border rounded-lg p-4" />
          </CardContent>
        </Card>
      </div>
    </div>
  );

}
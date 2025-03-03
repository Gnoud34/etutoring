// app/users/page.tsx
'use client'; // Đánh dấu là Client Component

import React, { useState, useEffect } from 'react';

interface User {
  id: string;
  username: string | null;
  email: string;
  fullName: string;
  role: string;
  // Thêm các thuộc tính khác của User nếu cần
}

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/users'); // Gọi API endpoint
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setUsers(data);
} catch (e: unknown) {
    let errorMessage = 'Có lỗi xảy ra khi lấy dữ liệu.';
    if (e instanceof Error) {
        errorMessage = e.message;
    }
    setError(errorMessage);
    console.error("Lỗi fetch:", e);
}
  
    };

    fetchUsers();
  }, []);

  if (error) {
    return <div>Lỗi: {error}</div>;
  }

  return (
    <div>
      <h1>Danh sách người dùng</h1>
      <ul>
        {users.map((user) => (
          <li key={user.id}>
            {user.fullName} ({user.email}) - {user.role}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default UsersPage;

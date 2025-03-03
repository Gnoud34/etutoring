// components/UserList.tsx
'use client'

import { useState, useEffect } from 'react';

interface User {
  id: string;
  username: string | null;
  email: string;
  // Thêm các thuộc tính khác của User từ Prisma schema của bạn
}

export default function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {

        const response = await fetch('/api/users');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setUsers(data.users);
        setLoading(false);

    }

    fetchUsers();
  }, []);

  if (loading) {
    return <p>Loading users...</p>;
  }



  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>
          {user.username ? `${user.username} (${user.email})` : user.email}
        </li>
      ))}
    </ul>
  );
}

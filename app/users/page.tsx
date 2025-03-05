// app/users/page.tsx
'use client'; // Đánh dấu là Client Component

import React, { useState, useEffect } from 'react';

interface User {
  id: string;
  username: string | null;
  email: string;
  fullName: string;
  role: string;
  gender: string | null;
  dateOfBirth: Date | null;
  phoneNumber: string | null;
  address: string | null;
  avatarUrl: string | null;
  createdAt: Date; 


}

const UsersPage = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await fetch('/api/users'); // Call API endpoint
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setUsers(data);
} catch (e: unknown) {
    let errorMessage = 'Error while take infor.';
    if (e instanceof Error) {
        errorMessage = e.message;
    }
    setError(errorMessage);
    console.error("Fetch error:", e);
}
  
    };

    fetchUsers();
  }, []);

  if (error) {
    return <div>Error: {error}</div>;
  }

  return (
    <div>
      <h1>Danh sách người dùng</h1>
      <table border={1} cellPadding={10}>
        <thead>
          <tr>
            {/* <th>ID</th> */}
            {/* <th>Avatar</th> */}
            <th>Name</th>
            <th>Email</th>
            <th>Username</th>
            <th>Role</th>
            <th>Gender</th>
            <th>DoB</th>
            <th>Phone Num</th>
            <th>Address</th>
            <th>Create At</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              {/* <td>{user.id}</td> */}
              {/* <td>
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt="Avatar" width={50} height={50} />
                ) : (
                  "N/A"
                )}
              </td> */}
              <td>{user.fullName}</td>
              <td>{user.email}</td>
              <td>{user.username ?? "N/A"}</td>
              <td>{user.role}</td>
              <td>{user.gender ?? "N/A"}</td>
              <td>{user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString(): "N/A"}</td>
              <td>{user.phoneNumber ?? "N/A"}</td>
              <td>{user.address ?? "N/A"}</td>
              <td>{new Date(user.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UsersPage;
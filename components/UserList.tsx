// 'use client';

// import { useState, useEffect } from 'react';

// interface User {
//   id: string;
//   username: string | null;
//   email: string;
//   fullName: string;
//   role: string;
//   gender: string | null;
//   dateOfBirth: string | null;
//   phoneNumber: string | null;
//   address: string | null;
//   avatarUrl: string | null;
//   createdAt: string;
// }

// export default function UserList() {
//   const [users, setUsers] = useState<User[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState<string | null>(null);

//   useEffect(() => {
//     async function fetchUsers() {
//       try {
//         const response = await fetch('/api/users');
//         if (!response.ok) {
//           throw new Error(`HTTP error! status: ${response.status}`);
//         }
//         const data = await response.json();

//         console.log("API response:", data); // Kiểm tra dữ liệu API

//         if (Array.isArray(data)) {
//           setUsers(data);
//         } else if (Array.isArray(data.users)) {
//           setUsers(data.users);
//         } else {
//           throw new Error("Invalid data format: expected an array.");
//         }
//       } catch (error) {
//         setError(error instanceof Error ? error.message : "Unknown error");
//       } finally {
//         setLoading(false);
//       }
//     }

//     fetchUsers();
//   }, []);

//   if (loading) {
//     return <p>Loading users...</p>;
//   }

//   if (error) {
//     return <p>Lỗi: {error}</p>;
//   }

//   return (
//     <div>
//       <table border={1} cellPadding={8} style={{ borderCollapse: 'collapse', width: '100%' }}>
//         <thead>
//           <tr>
//           {/* <th>ID</th> */}
//             {/* <th>Avatar</th> */}
//             <th>Name</th>
//             <th>Email</th>
//             <th>Username</th>
//             <th>Role</th>
//             <th>Gender</th>
//             <th>DoB</th>
//             <th>Phone Num</th>
//             <th>Address</th>
//             <th>Create At</th>
//           </tr>
//         </thead>
//         <tbody>
//           {users.length > 0 ? (
//             users.map((user) => (
//               <tr key={user.id}>
//                 {/* <td>{user.id}</td> */}
//                 <td>{user.fullName || "N/A"}</td>
//                 <td>{user.email}</td>
//                 <td>{user.username || "N/A"}</td>
//                 <td>{user.role}</td>
//                 <td>{user.gender || "N/A"}</td>
//                 <td>{user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString() : "N/A"}</td>
//                 <td>{user.phoneNumber || "N/A"}</td>
//                 <td>{user.address || "N/A"}</td>
//                 <td>
//                   {user.avatarUrl ? (
//                     <img src={user.avatarUrl} alt="Avatar" width="50" height="50" style={{ borderRadius: '50%' }} />
//                   ) : (
//                     "N/A"
//                   )}
//                 </td>
//                 <td>{new Date(user.createdAt).toLocaleDateString()}</td>
//               </tr>
//             ))
//           ) : (
//             <tr>
//               <td colSpan={11} style={{ textAlign: 'center' }}>Không có người dùng nào.</td>
//             </tr>
//           )}
//         </tbody>
//       </table>
//     </div>
//   );
// }

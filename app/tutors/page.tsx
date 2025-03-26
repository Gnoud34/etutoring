// 'use client'
//
// import Link from "next/link";
// import { useEffect, useState } from "react";
//
// interface Tutor {
//     id: string;
//     fullName: string | null;
//     email: string ;
//
// }
//
// export default function TutorPage(){
//     const [tutors, setTutors] = useState<Tutor[]> ([]);
//     const [error, setErrors] = useState<string|null> (null);
//
//     useEffect(() => {
//         async function fetchTutors(){
//             try {
//                 const response = await fetch('api/tutors');
//                 if(!response.ok) throw new Error ('HTTP error: ${respnse.status}');
//                 const data = await response.json();
//                 setTutors(data);
//             }
//             catch (error) {
//                 setErrors(error instanceof Error ? error.message: 'failed to load tutors')
//             }
//         }
//         fetchTutors();
//     }, []);
//
//     if (error) return <div>Error: {error}</div>;
//     if (!tutors.length) return <div>Loading tutors...</div>;
//
//     return (
//         <div>
//             <h1>Tutors</h1>
//             <ul>
//                     {tutors.map((tutor) => (
//                         <li key={tutor.id}>
//                             <Link href = {`/tutors/${tutor.id}`}> <span style = {{ fontWeight: 'bold' }}>{tutor.fullName}</span> </Link>
//                             <p>{tutor.email}</p>
//                             {/* <td><Image src =
//                             // { student.avatarUrl || "app\public\faceSample.png" }
//                             //     alt="avatar" width= {50} height={50} /></td> */}
//                         </li>
//                     ))}
//             </ul>
//         </div>
//     )
// }


'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import {Edit, Eye, Search, Trash} from 'lucide-react';

interface Tutor {
    id: string;
    fullName: string | null;
    email: string;
    phoneNumber?: string;
    address?: string;
    avatarUrl?: string;
}

export default function TutorPage() {
    const [tutors, setTutors] = useState<Tutor[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setErrors] = useState<string | null>(null);

    useEffect(() => {
        async function fetchTutors() {
            try {
                const response = await fetch('/api/tutors');
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                const data = await response.json();
                setTutors(data);
            } catch (error) {
                setErrors(error instanceof Error ? error.message : 'Failed to load tutors');
            }
        }
        fetchTutors();
    }, []);

    const filteredTutors = tutors.filter(
        (tutor) =>
            tutor.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tutor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            tutor.phoneNumber?.includes(searchTerm)
    );

    if (error) return <div>Error: {error}</div>;
    if (!tutors.length) return <div>Loading tutors...</div>;

    return (
        <div className="container mx-auto p-4">
            <div>
                <h1 className="text-2xl font-bold mb-4">Tutor</h1>
            </div>

            {/* Thanh tìm kiếm */}
            <div className="relative mb-6">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Tìm kiếm theo tên, số điện thoại hoặc email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9 max-w-sm bg-background"
                />
            </div>
            {/* Bảng danh sách tutor */}
            <div className="rounded-md border bg-background shadow-sm">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[100px]">Hình ảnh</TableHead>
                            <TableHead>Tên</TableHead>
                            <TableHead>Số điện thoại</TableHead>
                            <TableHead>Email</TableHead>
                            <TableHead>Địa chỉ</TableHead>
                            <TableHead className="w-[120px] text-center">Thao tác</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredTutors.map((tutor) => (
                            <TableRow key={tutor.id}>
                                {/* Hình ảnh */}
                                <TableCell>
                                    <div className="relative h-12 w-12 overflow-hidden rounded-md">
                                        <Image
                                            src={tutor.avatarUrl?.startsWith('http') ? tutor.avatarUrl : '/default-avatar.png'}
                                            alt={tutor.fullName || 'Tutor Avatar'}
                                            width={48}
                                            height={48}
                                            className="object-cover rounded-md"
                                        />
                                    </div>
                                </TableCell>

                                {/* Thông tin tutor */}
                                <TableCell className="font-medium">
                                    <Link href={`/tutors/${tutor.id}`} className="hover:underline">
                                        {tutor.fullName}
                                    </Link>
                                </TableCell>
                                <TableCell>{tutor.phoneNumber || 'N/A'}</TableCell>
                                <TableCell>{tutor.email}</TableCell>
                                <TableCell>{tutor.address || 'N/A'}</TableCell>

                                {/* Hành động */}
                                <TableCell className="text-center">
                                    <div className="flex justify-center gap-2">
                                        <Button variant="ghost" size="sm">
                                            <Link href={`/tutors/${tutor.id}`}>
                                                <Eye className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                        <Button variant="ghost" size="sm">
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="destructive" size="sm">
                                            <Trash className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}


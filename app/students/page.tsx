'use client';
import Link from "next/link";
// import Image from 'next/image'; 
import { useEffect, useState } from "react";


interface Student {
    id: string;
    fullName: string | null;
    email: string;
    // avatarUrl: string | null;
}

export default function StudentPage(){
    const [students, setStudents] = useState<Student[]> ([]);
    const [error, setErrors] = useState<string | null> (null);

    useEffect(() => {
        async function fetchStudents(){
            try {
                const response = await fetch('/api/students');
                if(!response.ok) throw new Error('HTTP error:  ${response.status}');
                const data = await response.json();
                setStudents(data);
            }
            catch (error){
                setErrors(error instanceof Error ? error.message : 'Failed to load students');

            }
        }
        fetchStudents();
    }, []);
    if (error) return <div>Error: {error}</div>;
    if (!students.length) return <div>Loading students...</div>;

    return (
        <div>
            <h1>Students</h1>
            <ul>
                    {students.map((student) => (
                        <li key={student.id}>
                            <Link href = {`/students/${student.id}`}> <span style = {{ fontWeight: 'bold' }}>{student.fullName}</span> </Link>
                            <p>{student.email}</p>
                            {/* <td><Image src =
                            // { student.avatarUrl || "app\public\faceSample.png" } 
                            //     alt="avatar" width= {50} height={50} /></td> */}
                        </li>
                    ))}
            </ul>
        </div>
    )
}

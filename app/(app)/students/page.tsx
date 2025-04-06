'use client';

import { useEffect, useState } from "react";
import StudentsTable from "@/components/client/Student-Table";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";


interface Student {
    id: string;
    gender: string;
    dateOfBirth: string;
    placeOfBirth: string;
    fullName: string;
    phoneNumber: string;
    email: string;
    address: string;
}

export default function StudentPage() {
    const [students, setStudents] = useState<Student[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        async function fetchStudents() {
            try {
                const response = await fetch('/api/students');
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                const data = await response.json();
                setStudents(data);
            } catch (error) {
                setError(error instanceof Error ? error.message : 'Failed to load students');
            } finally {
                setLoading(false);
            }
        }
        fetchStudents();
    }, []);

    if (loading) {
        return (
          <div className='flex items-center justify-center h-[calc(100vh-80px)]'>
            <LoadingSpinner size="lg" />
          </div>
        );
      };
    if (error) return <div className="text-red-500">Error: {error}</div>;

    return (
        <div className="container mx-auto p-4">
            <StudentsTable students={students} />
        </div>
    );
}
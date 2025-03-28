'use client';

import { useEffect, useState } from "react";
import TutorsTable from "@/components/client/Tutor-Table";


interface Tutor {
    id: string;
    fullName: string;
    phoneNumber: string;
    email: string;
    address: string;
}

export default function TutorPage() {
    const [tutors, setTutors] = useState<Tutor[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);


    useEffect(() => {
        async function fetchTutors() {
            try {

                const response = await fetch('/api/tutors');
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                const data = await response.json();
                setTutors(data);
            } catch (error) {
                setError(error instanceof Error ? error.message : 'Failed to load tutors');
            } finally {
                setLoading(false);
            }
        }
        fetchTutors();
    }, []);


    if (loading) return <div>Loading tutors...</div>;
    if (error) return <div className="text-red-500">Error: {error}</div>;



    return (

        <div className="container mx-auto p-4">
            <h1 className="text-2xl font-bold mb-4">Tutors</h1>
            <TutorsTable tutors={tutors} />
        </div>
    );
}

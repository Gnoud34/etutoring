'use client';
import {useEffect, useState} from "react";

interface TutorStudent {
    id: string;
    Tutor: {
        id: string;
        fullName: string;
        email: string;
    };
    Student: {
        id: string;
        fullName: string;
        email: string
    };
}

export default function TutorStudentPage(){
    const [tutorStudents, setTutorStudents] = useState<TutorStudent[]>([]);
    const [error, setError] = useState<string | null> (null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        async function fetchTutorStudents(){
            try {
                const response = await fetch(`api/tutorstudents`);
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                const data = await response.json();
                setTutorStudents(data)

            }catch(error){
                setError(error instanceof Error ? error.message : 'Failed to load tutors');
            } finally {
                setLoading(false);
            }
        } fetchTutorStudents();
    },[]);

    if (loading) return <div>Loading ...</div>;
    if (error) return <div className="text-red-500">Error: {error}</div>;
    return (
        
        <div>
            <h1>Tutor-Student</h1>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Tutor Full Name</th>
                        <th>Tutor Email</th>
                        <th>Student Full Name</th>
                        <th>Student Email</th>
                    </tr>
                </thead>
                <tbody>
                    {tutorStudents.map((pair) => (
                        <tr key={pair.id}>
                            <td>{pair.id}</td>
                            <td>{pair.Tutor.fullName}</td>
                            <td>{pair.Tutor.email}</td>
                            <td>{pair.Student.fullName}</td>
                            <td>{pair.Student.email}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>

    );
}
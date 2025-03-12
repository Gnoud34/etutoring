'use client'

import Link from "next/link";
import { useEffect, useState } from "react";

interface Tutor {
    id: string;
    fullName: string | null;
    email: string ;

}

export default function TutorPage(){
    const [tutors, setTutors] = useState<Tutor[]> ([]);
    const [error, setErrors] = useState<string|null> (null);

    useEffect(() => {
        async function fetchTutors(){
            try {
                const response = await fetch('api/tutors');
                if(!response.ok) throw new Error ('HTTP error: ${respnse.status}');
                const data = await response.json();
                setTutors(data);
            }
            catch (error) {
                setErrors(error instanceof Error ? error.message: 'failed to load tutors')
            }
        }
        fetchTutors();
    }, []);

    if (error) return <div>Error: {error}</div>;
    if (!tutors.length) return <div>Loading tutors...</div>;

    return (
        <div>
            <h1>Tutors</h1>
            <ul>
                    {tutors.map((tutor) => (
                        <li key={tutor.id}>
                            <Link href = {`/tutors/${tutor.id}`}> <span style = {{ fontWeight: 'bold' }}>{tutor.fullName}</span> </Link>
                            <p>{tutor.email}</p>
                            {/* <td><Image src =
                            // { student.avatarUrl || "app\public\faceSample.png" } 
                            //     alt="avatar" width= {50} height={50} /></td> */}
                        </li>
                    ))}
            </ul>
        </div>
    )
}

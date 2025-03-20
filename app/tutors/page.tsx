'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import Image from "next/image";

interface Tutor {
    id: string;
    fullName: string | null;
    email: string ;
    avatarUrl: string | null;

}

export default function TutorPage(){
    const [tutors, setTutors] = useState<Tutor[]> ([]);

    useEffect(() => {
        async function fetchTutors(){
            try {
                const response = await fetch('api/tutors');
                if(!response.ok) throw new Error ('HTTP error: ${response.status}');
                const data = await response.json();
                setTutors(data);
            }
            catch (error) {
                console.error( 'failed to load tutors', error);
            }
        }
        fetchTutors();
    }, []);

    if (!tutors.length) return <div>Loading tutors...</div>;


    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Tutors</h1>
            <ul className="space-y-4">
                {tutors.map((tutor) => (
                    <li key={tutor.id} >
                        {tutor.avatarUrl && tutor.avatarUrl.startsWith("http") ? (
                            <Image
                                src={tutor.avatarUrl}
                                alt="Tutor avatar"
                                width={50}
                                height={50}
                                
                            />
                        ) : (
                            <Image
                                src="/faceSample.png"
                                alt="Default avatar"
                                width={50}
                                height={50}
                                
                            />
                        )}
                        
                        <div>
                            <Link href={`/tutors/${tutor.id}`}>
                                <span className="text-lg font-bold text-blue-600 hover:underline">{tutor.fullName}</span>
                            </Link>
                            <p className="text-gray-600">{tutor.email}</p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

'use client'

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";


interface Student {
    id: string;
    fullName: string;
    email: string;
}

interface Tutor {
    fullName: string;
    gender: string | null;
    dateOfBirth: string | null;
    phoneNumber: string | null;
    address: string | null;
    email : string;
    avatarUrl: string | null;
    students: Student[];
}

export default function TutorDetailPage(){
    const {id} = useParams();
    const [tutor, setTutor] = useState<Tutor | null> (null);

    useEffect(() => {
        async function fetchTutor(){
            if (!id) return;

            try {
                const response = await fetch(`/api/tutors/${id}`);
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`)
                const data = await response.json();
                setTutor(data);
            } catch(error){
                console.error("failed to load tutor info" , error );
            }
        }
        fetchTutor();
    }, [id]);


    if (!tutor) return <div>Loading tutor info...</div>;

    return (
        <div>
          <h1>Tutor Info</h1>
          <p>{tutor.avatarUrl && tutor.avatarUrl.startsWith("http") ? (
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
            </p>
          <h2>{tutor.fullName}</h2>
          <p>Gender: {tutor.gender}</p>
          <p>Date of Birth: {tutor.dateOfBirth}</p>
          <p>Phone: {tutor.phoneNumber}</p>
          <p>Email: {tutor.email}</p>
          <p>Address: {tutor.address}</p>

        
          <h2>Students</h2>
            {tutor.students.length > 0 ? (
                <ul className="mt-2">
                    {tutor.students.map((student) => (
                        <li key={student.id}>
                            <p><strong>{student.fullName}</strong></p>
                            <p>Email: {student.email}</p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No students assigned to this tutor.</p>
            )}

         </div>

        

      );
}
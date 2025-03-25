'use client'

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";


interface Tutor {
    fullName: string;
    gender: string | null;
    dateOfBirth: string | null;
    phoneNumber: string | null;
    address: string | null;
    email : string;
    avatarUrl: string | null;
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
                console.error("failed to load student info" , error );
            }
        }
        fetchTutor();
    }, [id]);


    if (!tutor) return <div>Loading student info...</div>;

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

         </div>
      );
}
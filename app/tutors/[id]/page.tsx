"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

interface Student {
    id: string;
    fullName: string;
    email: string;
}

interface Schedule {
    id: string;
    startTime: string;
    endTime: string;
    attendance: boolean | null;
    note: string | null;
}

interface Tutor {
    fullName: string;
    gender: string | null;
    dateOfBirth: string | null;
    phoneNumber: string | null;
    address: string | null;
    email: string;
    avatarUrl: string | null;
    students: Student[];
    schedules: Schedule[]; // Thêm schedules
}

export default function TutorDetailPage() {
    const { id } = useParams();
    const [tutor, setTutor] = useState<Tutor | null>(null);

    useEffect(() => {
        async function fetchTutor() {
            if (!id) return;

            try {
                const response = await fetch(`/api/tutors/${id}`);
                if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
                const data = await response.json();
                setTutor(data);
            } catch (error) {
                console.error("Failed to load tutor info", error);
            }
        }
        fetchTutor();
    }, [id]);

    if (!tutor) return <div>Loading tutor info...</div>;

    return (
        <div>
            <h1>Tutor Info</h1>
            <p>
                {tutor.avatarUrl && tutor.avatarUrl.startsWith("http") ? (
                    <Image src={tutor.avatarUrl} alt="Tutor avatar" width={50} height={50} />
                ) : (
                    <Image src="/faceSample.png" alt="Default avatar" width={50} height={50} />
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
                <ul>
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

            <h2>Schedules</h2>
            {tutor.schedules.length > 0 ? (
                <ul>
                    {tutor.schedules.map((schedule) => (
                        <li key={schedule.id}>
                            <p>
                                <strong>Schedule:</strong>
                                {new Date(schedule.startTime).toLocaleString()} - {new Date(schedule.endTime).toLocaleString()}
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No schedules found for this tutor.</p>
            )}

        </div>
    );
}

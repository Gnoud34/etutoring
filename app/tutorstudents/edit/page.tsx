'use client'
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

interface TutorStudent {
  id: string;
  Student: { fullName: string; email: string };
  Tutor: { id: string; email: string };
}

interface Tutor {
  id: string;
  fullName: string;
  email: string;
}

export default function EditTutorStudent() {
  const [tutorStudents, setTutorStudents] = useState<TutorStudent[]>([]);
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [updates, setUpdates] = useState<{ [key: string]: string }>({});
  const searchParams = useSearchParams();
  const tutorIdFilter = searchParams.get("tutorId");
  const router = useRouter();


  useEffect(() => {
    fetch("/api/tutorstudents/edit")
      .then((res) => res.json())
      .then((data) => {
        setTutorStudents(
          tutorIdFilter
            ? data.tutorStudents.filter((ts: TutorStudent) => ts.Tutor.id === tutorIdFilter)
            : data.tutorStudents
        );
        setTutors(data.tutors);
      });
  }, [tutorIdFilter]);

  const handleChange = (tutorStudentId: string, newTutorId: string) => {
    setUpdates((prev) => ({ ...prev, [tutorStudentId]: newTutorId }));
  };




  const handleSave = async () => {
    if (Object.keys(updates).length === 0) {
      alert("No updates to save!");
      return;
    }

    try {
      const response = await fetch("/api/tutorstudents/edit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates }),
      });

      const data = await response.json();

      if (response.ok) {
        router.push('/tutorstudents');
      } else {
        throw new Error(data.error || "Update failed");
      }

    } catch {
      alert(`Error`);
    }
  };


  return (
    <div>
      <h1>Edit Tutor Assignments</h1>
      {tutorStudents.map((ts) => (
        <div key={ts.id}>
          <span>{ts.Student.fullName} - {ts.Student.email}</span>
          <select onChange={(e) => handleChange(ts.id, e.target.value)}>
            <option value="">{ts.Tutor.email}</option>
            {tutors.map((tutor) => (
              <option key={tutor.id} value={tutor.id}>{tutor.fullName} ({tutor.email})</option>
            ))}
          </select>
        </div>
      ))}
      <button onClick={handleSave}>Save Changes</button>
    </div>
  );
}

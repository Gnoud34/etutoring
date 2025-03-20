/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";


export default function CreateCourse() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tutorId, setTutorId] = useState("");
  const [tutors, setTutors] = useState([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/tutors")
  .then((res)  => res.json())
  .then((data) => setTutors(data))
  .catch((error) => console.error("Cant load tutors:", error));
  }, []);


  const handleSubmit = async (e: any) => {
    e.preventDefault();
  
    console.log("Submitting course:", { name, description, tutorId }); // Debug
  
    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, tutorId }), // Đảm bảo có tutorId
    });
  
    const data = await res.json();
    console.log("Response from API:", data); // Debug
  
    if (res.ok) {
      router.push("/courses");
    } else {
      console.error("Error:", data);
    }
  };
  
  return (
    <div>
      <h1>Create Course</h1>
      <form onSubmit={handleSubmit}>
        <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
        <textarea placeholder="Des" value={description} onChange={(e) => setDescription(e.target.value)} />
        <select value={tutorId} onChange={(e) => setTutorId(e.target.value)} required>
          <option value="">Chọn Tutor</option>
          {tutors.map((tutor: any) => (
            <option key={tutor.id} value={tutor.id}>
              {tutor.fullName}
            </option>
          ))}
        </select>
        <button type="submit">Create</button>
      </form>
    </div>
  );
}

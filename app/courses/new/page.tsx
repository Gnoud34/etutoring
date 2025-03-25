// /* eslint-disable @typescript-eslint/no-explicit-any */
// "use client";
// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
//
//
// export default function CreateCourse() {
//   const [name, setName] = useState("");
//   const [description, setDescription] = useState("");
//   const [tutorId, setTutorId] = useState("");
//   const [tutors, setTutors] = useState([]);
//   const router = useRouter();
//
//   useEffect(() => {
//     fetch("/api/tutors")
//   .then((res)  => res.json())
//   .then((data) => setTutors(data))
//   .catch((error) => console.error("Cant load tutors:", error));
//   }, []);
//
//
//   const handleSubmit = async (e: any) => {
//     e.preventDefault();
//
//     console.log("Submitting course:", { name, description, tutorId }); // Debug
//
//     const res = await fetch("/api/courses", {
//       method: "POST",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify({ name, description, tutorId }), // Đảm bảo có tutorId
//     });
//
//     const data = await res.json();
//     console.log("Response from API:", data); // Debug
//
//     if (res.ok) {
//       router.push("/courses");
//     } else {
//       console.error("Error:", data);
//     }
//   };
//
//   return (
//     <div>
//       <h1>Create Course</h1>
//       <form onSubmit={handleSubmit}>
//         <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
//         <textarea placeholder="Des" value={description} onChange={(e) => setDescription(e.target.value)} />
//         <select value={tutorId} onChange={(e) => setTutorId(e.target.value)} required>
//           <option value="">Chọn Tutor</option>
//           {tutors.map((tutor: any) => (
//             <option key={tutor.id} value={tutor.id}>
//               {tutor.fullName}
//             </option>
//           ))}
//         </select>
//         <button type="submit">Create</button>
//       </form>
//     </div>
//   );
// }


"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";

interface Tutor {
  id: string;
  fullName: string;
}

export default function CreateCourse() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [tutorId, setTutorId] = useState("");
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const router = useRouter();

  useEffect(() => {
    fetch("/api/tutors")
        .then((res) => res.json())
        .then((data) => setTutors(data))
        .catch((error) => console.error("Cant load tutors:", error));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const res = await fetch("/api/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, tutorId }),
    });

    if (res.ok) {
      router.push("/courses");
    } else {
      console.error("Error creating course");
    }
  };

  return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <Card className="w-full max-w-lg p-6 shadow-lg">
          <CardHeader>
            <h1 className="text-2xl font-bold">Thêm khóa học</h1>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium">Tên khóa học</label>
                <Input type="text" placeholder="Nhập tên khóa học" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                <label className="block text-sm font-medium">Mô tả</label>
                <Textarea placeholder="Nhập mô tả" value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div>
                <label className="block text-sm font-medium">Giảng viên</label>
                <Select onValueChange={setTutorId} value={tutorId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Chọn giảng viên" />
                  </SelectTrigger>
                  <SelectContent>
                    {tutors.map((tutor) => (
                        <SelectItem key={tutor.id} value={tutor.id}>
                          {tutor.fullName}
                        </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white">
                Thêm khóa học
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
  );
}

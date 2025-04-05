"use client";

import { useState } from "react";
import bcrypt from "bcryptjs";

export default function HashPage() {
  const [password, setPassword] = useState("");
  const [hashedPassword, setHashedPassword] = useState("");

  const handleHashPassword = async () => {
    if (!password) return;
    const saltRounds = 10;
    const hash = await bcrypt.hash(password, saltRounds);
    setHashedPassword(hash);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <h1 className="text-2xl font-bold mb-4">Hash Password with bcrypt</h1>
      <input
        type="password"
        placeholder="Enter password"
        className="border p-2 rounded mb-2 w-64"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button
        onClick={handleHashPassword}
        className="bg-blue-500 text-white px-4 py-2 rounded"
      >
        Hash Password
      </button>
      {hashedPassword && (
        <div className="mt-4 p-2 bg-white border rounded w-64 break-all">
          <strong>Hashed Password:</strong>
          <p className="text-xs">{hashedPassword}</p>
        </div>
      )}
    </div>
  );
}

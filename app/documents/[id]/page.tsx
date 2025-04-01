"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";

interface DocumentDetail {
  id: string;
  text: string;
  userId: string;
  fileName: string;
  documentUrl: string;
  createdAt: string;
}

export default function DocumentDetailPage() {
  const { id } = useParams();
  const [document, setDocument] = useState<DocumentDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchDocument() {
      if (!id) return;

      try {
        const response = await fetch(`/api/documents?id=${id}`); // Sử dụng API documents của bạn
        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        if (data.success && data.data) {
          setDocument(data.data);
          setLoading(false);
        } else {
          setError(data.message || "Failed to load document.");
          setLoading(false);
        }
      } catch (err: any) {
        setError(err.message || "An unexpected error occurred.");
        setLoading(false);
      }
    }

    fetchDocument();
  }, [id]);

  if (loading) {
    return <div>Loading document details...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (!document) {
    return <div>Document not found.</div>;
  }

  return (
    <div>
      <h1>Document Details</h1>
      <h2>{document.fileName}</h2>
      <p>ID: {document.id}</p>
      <p>Text: {document.text}</p>
      <p>User ID: {document.userId}</p>
      <p>
        Document URL:{" "}
        <a
          href={document.documentUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {document.documentUrl}
        </a>
      </p>
      <p>Created At: {new Date(document.createdAt).toLocaleString()}</p>
    </div>
  );
}

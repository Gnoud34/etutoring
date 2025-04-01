'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, UploadCloud, CheckCircle, AlertCircle, ExternalLink, User as UserIcon, Info } from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';

type User = {
  id: string;
  username?: string;
  email: string;
  role?: string;
  avatarUrl?: string;
  fullName?: string;
};

type UploadResult = {
  documentId: string;
  fileName: string;
  documentUrl: string | null;
};

export default function DocumentUploadForm() {
  const [file, setFile] = useState<File | null>(null);
  const [desiredFileName, setDesiredFileName] = useState('');
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const fetchUserData = async () => {
      setIsLoadingUser(true);
      try {
        const response = await fetch('/api/auth/me');
        if (response.ok) {
          const data = await response.json();
          const userData = data.user || data;
          if (userData && userData.id) {
              setUser(userData as User);
          } else {
              setError("Could not retrieve user information. Please log in again.");
              setUser(null);
          }
        } else {
          setError("You need to log in to upload.");
          setUser(null);
        }
      } catch (fetchError) {
        console.error("Error fetching user:", fetchError);
        setError("Connection error while fetching user information.");
        setUser(null);
      } finally {
        setIsLoadingUser(false);
      }
    };
    fetchUserData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setDesiredFileName(selectedFile.name.replace(/\.[^/.]+$/, ""));
      setError(null);
      setUploadResult(null);
    } else {
      setFile(null);
      setDesiredFileName('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !desiredFileName || !user) {
      setError('Please select a file, enter the desired filename, and ensure you are logged in.');
      return;
    }

    setUploading(true);
    setError(null);
    setUploadResult(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('desiredFileName', desiredFileName);

    try {
      const response = await fetch('/api/upload-document', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        setUploadResult(result as UploadResult);
        setFile(null);
        setDesiredFileName('');
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        setError(result.message || 'Upload failed.');
      }
    } catch (err) {
      console.error('Upload error:', err);
      setError('Network error or unknown error during upload.');
    } finally {
      setUploading(false);
    }
  };

   const acceptedDocumentTypes = ".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt";

  return (
    <div className="container mx-auto py-8 px-4">
      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold flex items-center gap-2">
            <UploadCloud className="h-6 w-6" /> Upload New Document
          </CardTitle>
          <CardDescription>
             Select a file and enter the desired name to upload.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">

            <div className="p-3 border rounded-md bg-secondary/50">
                {isLoadingUser ? (
                    <div className="flex items-center gap-2">
                         <Skeleton className="h-5 w-5 rounded-full" />
                         <Skeleton className="h-4 w-32" />
                    </div>
                ) : user ? (
                     <TooltipProvider delayDuration={100}>
                         <Tooltip>
                             <TooltipTrigger asChild>
                                 <div className="flex items-center gap-2 text-sm text-muted-foreground cursor-default">
                                     <UserIcon className="h-4 w-4" />
                                     <span>Uploading as: <span className="font-medium text-foreground">{user.fullName || user.username || user.email}</span></span>
                                     <Info className="h-3 w-3 text-muted-foreground/70"/>
                                 </div>
                            </TooltipTrigger>
                             <TooltipContent side="bottom" align="start">
                                 <p>UserId: {user.id}</p>
                                 <p>Email: {user.email}</p>
                                 <p>Role: {user.role}</p>
                            </TooltipContent>
                         </Tooltip>
                    </TooltipProvider>
                ) : (
                     <div className="flex items-center gap-2 text-sm text-destructive">
                         <AlertCircle className="h-4 w-4" />
                         <span>Could not load user information or you are not logged in.</span>
                     </div>
                )}
            </div>

            <div className="grid w-full items-center gap-1.5">
              <Label>Select Document File</Label> 

              <Label
                htmlFor="document-upload-hidden" 
                className={cn(
                  "flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground ring-offset-background", // Style cơ bản giống Input thường
                  "cursor-pointer hover:bg-accent hover:text-accent-foreground", 
                  (uploading || isLoadingUser || !user) && "cursor-not-allowed opacity-50" 
                )}
              >
                <span className="truncate">
                  {file ? file.name : "Choose file..."}
                </span>
                <UploadCloud className="h-4 w-4 text-muted-foreground" />
              </Label>

              <Input
                id="document-upload-hidden" 
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                disabled={uploading || isLoadingUser || !user}
                accept={acceptedDocumentTypes}
                className="hidden" 
              />

              {file && !uploading && (
                 <p className="text-xs text-muted-foreground mt-1">
                     Size: ({(file.size / 1024 / 1024).toFixed(2)} MB)
                 </p>
              )}
            </div>

             <div className="grid w-full items-center gap-1.5">
                 <Label htmlFor="desired-filename">Filename</Label>
                 <Input
                    id="desired-filename"
                    type="text"
                    placeholder="Enter the name you want to save this document as..."
                    value={desiredFileName}
                    onChange={(e) => setDesiredFileName(e.target.value)}
                    required
                    disabled={uploading || isLoadingUser || !user}
                 />
                  <p className="text-xs text-muted-foreground">This name will be saved in the database.</p>
             </div>

            {uploading && <p className="text-sm text-primary flex items-center gap-1"><Loader2 className="h-4 w-4 animate-spin"/> Processing...</p>}
            {error && (
              <div className="flex items-center gap-2 text-sm text-destructive font-medium">
                 <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}
            {uploadResult && (
               <div className="flex items-center gap-2 text-sm text-emerald-600 font-medium border border-emerald-200 bg-emerald-50 p-3 rounded-md">
                 <CheckCircle className="h-4 w-4" />
                 <div>
                    <span>Upload successful: {uploadResult.fileName}</span>
                    {uploadResult.documentUrl && (
                        <a href={`https://docs.google.com/viewerng/viewer?url=${encodeURIComponent(uploadResult.documentUrl)}`} target="_blank" rel="noopener noreferrer" className="ml-2 text-blue-600 hover:underline inline-flex items-center text-xs">
                           (View file <ExternalLink className="h-3 w-3 ml-1"/>)
                        </a>
                    )}
                 </div>
              </div>
            )}

             <CardFooter className="p-0 pt-6">
                 <Button
                    type="submit"
                    disabled={uploading || !file || !desiredFileName || isLoadingUser || !user}
                    className="w-full"
                 >
                    {uploading ? (
                        <>
                           <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Uploading...
                        </>
                    ) : (
                        <>
                            <UploadCloud className="mr-2 h-4 w-4" /> Upload Document
                        </>
                    )}
                 </Button>
             </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
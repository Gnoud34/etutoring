"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { format } from "date-fns"; // No longer need locale import
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Loader2, Edit, XCircle, CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type UserProfile = {
  id: string;
  username: string | null;
  fullName: string | null;
  phoneNumber: string | null;
  address: string | null;
  dateOfBirth: string | null;
  createdAt: string;
  email: string;
  role: string;
  avatarUrl: string | null;
  gender: string | null;
};

const profileFormSchema = z.object({
  fullName: z.string().min(1, "Full name cannot be empty").max(191),
  email: z.string().email("Invalid email address").max(191),
  gender: z.string().max(50).nullable().optional(),
  dateOfBirth: z.date({ invalid_type_error: "Invalid date of birth" }).nullable().optional(),
  phoneNumber: z.string().max(20).nullable().optional(),
  address: z.string().max(255).nullable().optional(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

const getInitials = (name: string | null | undefined): string => {
    if (!name) return "?";
    const names = name.split(" ");
    if (names.length === 1) return names[0][0]?.toUpperCase() || "?";
    return ((names[0][0]?.toUpperCase() || "") + (names[names.length - 1][0]?.toUpperCase() || ""));
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      fullName: '',
      email: '',
      gender: null,
      dateOfBirth: null,
      phoneNumber: null,
      address: null,
    },
  });

  useEffect(() => {
    let isMounted = true;
    setIsLoading(true);
    setError(null);

    async function fetchUserProfile() {
      try {
        const res = await fetch("/api/auth/me");
        if (!isMounted) return;
        if (res.ok) {
          const userData: UserProfile = await res.json();
          if (userData?.id) {
            setUser(userData);
            form.reset({
              fullName: userData.fullName || '',
              email: userData.email || '',
              gender: userData.gender || null,
              dateOfBirth: userData.dateOfBirth ? new Date(userData.dateOfBirth) : null,
              phoneNumber: userData.phoneNumber || null,
              address: userData.address || null,
            });
          } else {
             throw new Error("User data not found.");
          }
        } else if (res.status === 401) {
           setError("Authentication required.");
           router.push("/login?redirect=/profile");
        } else {
           const err = await res.json().catch(() => ({}));
           throw new Error(err.message || `Error fetching profile (${res.status})`);
        }
      } catch (err) {
        if(isMounted) setError(err instanceof Error ? err.message : "Failed to load profile.");
        console.error("Profile fetch error:", err);
      } finally {
        if(isMounted) setIsLoading(false);
      }
    }
    fetchUserProfile();
    return () => { isMounted = false };
  }, [router, form]);

  const onSubmit = async (data: ProfileFormData) => {
    setIsSaving(true);
    setError(null);
    const dataToSend = {
        ...data,
        dateOfBirth: data.dateOfBirth ? data.dateOfBirth.toISOString() : null,
    };

    try {
      const response = await fetch('/api/users/edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dataToSend),
      });
      const result = await response.json();
      if (response.ok) {
        toast.success("Profile updated successfully!");
        setUser(prevUser => prevUser ? { ...prevUser, ...result } : result);
        setIsEditing(false);
      } else {
        throw new Error(result.message || "Update failed.");
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : "An error occurred during update.";
      setError(errMsg);
      toast.error(errMsg);
      console.error("Profile update error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto p-4 lg:p-6 space-y-6">
        <Skeleton className="h-8 w-48 mb-4" />
        <Card>
          <CardHeader><Skeleton className="h-6 w-1/3" /></CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-24 w-24 rounded-full mx-auto" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-5 w-2/3" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !user) {
      return <div className="container mx-auto p-4 lg:p-6 text-center text-destructive">{error}</div>;
  }

  if (!user) {
      return <div className="container mx-auto p-4 lg:p-6 text-center">User profile not found.</div>;
  }

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl lg:text-3xl font-semibold">Profile</h1>
        {!isEditing && (
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            <Edit className="mr-2 h-4 w-4" /> Edit Profile
          </Button>
        )}
      </div>

      <Card className="shadow-md">
        <CardHeader>
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Avatar className="h-20 w-20 border-2 border-primary">
              <AvatarImage src={user.avatarUrl || undefined} alt={user.fullName || user.username || "Avatar"} />
              <AvatarFallback className="text-2xl">{getInitials(user.fullName)}</AvatarFallback>
            </Avatar>
            <div className="text-center sm:text-left">
              <CardTitle className="text-xl lg:text-2xl">{user.fullName || user.username}</CardTitle>
              <CardDescription>{user.email} ({user.role})</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isEditing ? (
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="space-y-1">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input id="fullName" {...form.register("fullName")} disabled={isSaving} />
                    {form.formState.errors.fullName && <p className="text-xs text-destructive">{form.formState.errors.fullName.message}</p>}
                 </div>
                 <div className="space-y-1">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" {...form.register("email")} disabled={isSaving} />
                    {form.formState.errors.email && <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>}
                 </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="gender">Gender</Label>
                   <Controller
                     control={form.control}
                     name="gender"
                     render={({ field }) => (
                       <Select onValueChange={field.onChange} value={field.value ?? ""} disabled={isSaving}>
                         <SelectTrigger id="gender">
                           <SelectValue placeholder="Select gender" />
                         </SelectTrigger>
                         <SelectContent>
                           <SelectItem value="Male">Male</SelectItem>
                           <SelectItem value="Female">Female</SelectItem>
                           <SelectItem value="Other">Other</SelectItem>
                         </SelectContent>
                       </Select>
                     )}
                   />
                   {form.formState.errors.gender && <p className="text-xs text-destructive">{form.formState.errors.gender.message}</p>}
                </div>
                 <div className="space-y-1">
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                     <Controller
                       control={form.control}
                       name="dateOfBirth"
                       render={({ field }) => (
                           <Popover>
                             <PopoverTrigger asChild>
                               <Button
                                 variant={"outline"}
                                 className={cn("w-full justify-start text-left font-normal", !field.value && "text-muted-foreground")}
                                 disabled={isSaving}
                               >
                                 <CalendarIcon className="mr-2 h-4 w-4" />
                                 {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                               </Button>
                             </PopoverTrigger>
                             <PopoverContent className="w-auto p-0" align="start">
                               <Calendar
                                 mode="single"
                                 selected={field.value ?? undefined}
                                 onSelect={field.onChange}
                                 disabled={isSaving}
                                 captionLayout="dropdown-buttons"
                                 fromYear={1970}
                                 toYear={new Date().getFullYear() - 10}
                                 initialFocus
                               />
                             </PopoverContent>
                           </Popover>
                       )}
                     />
                    {form.formState.errors.dateOfBirth && <p className="text-xs text-destructive">{form.formState.errors.dateOfBirth.message}</p>}
                 </div>
              </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-1">
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input id="phoneNumber" {...form.register("phoneNumber")} disabled={isSaving} />
                    {form.formState.errors.phoneNumber && <p className="text-xs text-destructive">{form.formState.errors.phoneNumber.message}</p>}
                   </div>
                   <div className="space-y-1">
                    <Label htmlFor="address">Address</Label>
                    <Input id="address" {...form.register("address")} disabled={isSaving} />
                    {form.formState.errors.address && <p className="text-xs text-destructive">{form.formState.errors.address.message}</p>}
                   </div>
               </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => {
                    setIsEditing(false);
                    form.reset(user ? {
                         fullName: user.fullName || '',
                         email: user.email || '',
                         gender: user.gender || null,
                         dateOfBirth: user.dateOfBirth ? new Date(user.dateOfBirth) : null,
                         phoneNumber: user.phoneNumber || null,
                         address: user.address || null,
                    } : {});
                    setError(null);
                }} disabled={isSaving}>
                    <XCircle className="mr-2 h-4 w-4" /> Cancel
                </Button>
                <Button type="submit" disabled={isSaving || !form.formState.isDirty}>
                  {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Save Changes
                </Button>
              </div>
               {error && <p className="text-sm text-destructive text-right mt-2">{error}</p>}
            </form>
          ) : (
            <div className="space-y-3 text-sm">
              <p><strong>Username:</strong> {user.username || "N/A"}</p>
              <p><strong>Full Name:</strong> {user.fullName || "N/A"}</p>
              <p><strong>Email:</strong> {user.email}</p>
              <p><strong>Role:</strong> {user.role}</p>
              <p><strong>Gender:</strong> {user.gender || "N/A"}</p>
              <p><strong>Date of Birth:</strong> {user.dateOfBirth ? format(new Date(user.dateOfBirth), 'PP') : "N/A"}</p>
              <p><strong>Phone Number:</strong> {user.phoneNumber || "N/A"}</p>
              <p><strong>Address:</strong> {user.address || "N/A"}</p>
              <p><strong>Created at:</strong> {format(new Date(user.createdAt), 'PPp')}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
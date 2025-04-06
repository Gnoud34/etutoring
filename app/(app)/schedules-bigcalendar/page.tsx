"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Calendar, dateFnsLocalizer, Views, type View } from 'react-big-calendar';
import {format} from 'date-fns/format';
import {parse} from 'date-fns/parse';
import {startOfWeek} from 'date-fns/startOfWeek';
import {getDay} from 'date-fns/getDay';
import {enUS} from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";


interface UserInfo {
    id: string;
    fullName: string | null;
    email?: string;
    avatarUrl?: string | null;
}
interface TutorStudentInfo {
    id: string;
    tutorId: string;
    studentId: string;
    Tutor: UserInfo;
    Student: UserInfo;
}
interface ScheduleData {
    id: string;
    startTime: string;
    endTime: string;
    note?: string | null;
    meetingUrl?: string | null;
    attendance?: boolean | null;
    tutorStudentId: string;
    tutorStudent: TutorStudentInfo;
}
interface CalendarEvent {
    title: string;
    start: Date;
    end: Date;
    resource: ScheduleData;
}

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

export default function SchedulesPage() {
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();
    const [currentView, setCurrentView] = useState<View>(Views.WEEK);
    const [currentDate, setCurrentDate] = useState<Date>(new Date());

    useEffect(() => {
        let isMounted = true;
        setLoading(true);
        setError(null);
        const fetchSchedules = async () => {
            try {
                const res = await fetch('/api/schedules');
                if (!isMounted) return;
                if (res.status === 401) { throw new Error("Authentication required to view schedules."); }
                if (!res.ok) { const err = await res.json().catch(() => ({})); throw new Error(err.message || `Error fetching schedules (${res.status})`); }
                const apiResponse = await res.json();
                if (apiResponse.success && Array.isArray(apiResponse.data)) {
                     const transformedEvents = apiResponse.data.map((schedule: ScheduleData): CalendarEvent | null => {
                         try {
                             const start = new Date(schedule.startTime);
                             const end = new Date(schedule.endTime);
                             if (isNaN(start.getTime()) || isNaN(end.getTime())) return null;
                             const title = `Session: ${schedule.tutorStudent?.Tutor?.fullName ?? 'Tutor'} - ${schedule.tutorStudent?.Student?.fullName ?? 'Student'}`;
                             return { title, start, end, resource: schedule };
                         } catch { return null; }
                     }).filter((event): event is CalendarEvent => event !== null);
                    if(isMounted) setEvents(transformedEvents);
                } else throw new Error(apiResponse.message || "Failed load data.");
            } catch (err) {
                 if(isMounted) setError(err instanceof Error ? err.message : "Unknown error.");
            } finally {
                if (isMounted) setLoading(false);
            }
        };
        fetchSchedules();
        return () => { isMounted = false; };
    }, []);

    useEffect(() => {
        if (!loading && error === "Authentication required.") {
            router.push("/login?redirect=/schedules");
        }
    }, [loading, error, router]);

    const handleSelectEvent = useCallback((event: CalendarEvent) => {
         alert(
             `Session Details:\n` +
             `ID: ${event.resource.id}\n` +
             `Tutor: ${event.resource.tutorStudent?.Tutor?.fullName || 'N/A'}\n` +
             `Student: ${event.resource.tutorStudent?.Student?.fullName || 'N/A'}\n` +
             `Time: ${format(event.start, 'Pp')} - ${format(event.end, 'Pp')}\n` +
             `Meet Link: ${event.resource.meetingUrl || 'Not set'}`
         );
    }, []);

    const handleViewChange = useCallback((newView: View) => {
        setCurrentView(newView);
    }, []);

    const handleNavigate = useCallback((newDate: Date) => {
        setCurrentDate(newDate);
    }, []);

    const { scrollToTime } = useMemo(() => ({
          scrollToTime: new Date(1970, 1, 1, 7),
        }), []);

    if (loading) {
        return (
            <div className="container mx-auto p-4 lg:p-6 space-y-4">
                <Skeleton className="h-8 w-48 mb-4" />
                <Skeleton className="h-[90vh] w-full rounded-md" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="container mx-auto px-4 py-8 text-center">
                 <Alert variant="destructive" className="max-w-lg mx-auto">
                   <Terminal className="h-4 w-4" />
                   <AlertTitle>Error Loading Schedules</AlertTitle>
                   <AlertDescription>{error}</AlertDescription>
                 </Alert>
            </div>
        );
    }

    return (
        <div className="container mx-auto p-4 lg:p-6">
             <h1 className="text-2xl lg:text-3xl font-semibold mb-6">My Schedules</h1>
            <div className="h-[90vh] md:h-[90vh] bg-card p-4 rounded-md border shadow-sm">
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    date={currentDate}
                    onNavigate={handleNavigate}
                    view={currentView}
                    onView={handleViewChange}
                    views={[Views.MONTH, Views.WEEK, Views.DAY, Views.AGENDA]}
                    scrollToTime={scrollToTime}
                    onSelectEvent={handleSelectEvent}
                    popup
                    style={{ height: '100%' }}
                    className="text-foreground" // Thêm class cơ bản
                />
            </div>
        </div>
    );
}
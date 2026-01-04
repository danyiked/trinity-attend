"use client";

import { useState } from "react";
import { format } from "date-fns";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { createCourse, createAttendanceSession, getSessionDetails, markAttendance, updateCourse, deleteCourse } from "@/lib/actions/lecturer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BookOpen, 
  Calendar, 
  TrendingUp, 
  Plus, 
  LogOut,
  MoreVertical,
  Pencil,
  Trash2,
  FileSpreadsheet
} from "lucide-react";



// Local type definitions to bypass Prisma generation issues
interface Course {
  id: string;
  code: string;
  title: string;
  level: number;
  semester: "FIRST" | "SECOND";
  totalWeeks: number;
  scheduledDays: string[];
  attendanceSessions?: AttendanceSession[];
  _count?: { attendanceSessions: number };
}


interface LecturerProfile {
    id: string;
    userId: string;
    facultyId: string;
    departmentId: string;
    faculty: { id: string; name: string };
    department: { id: string; name: string };
    courses: any[];
}

type DashboardData = {
  lecturer: LecturerProfile & {
      name: string | null;
      email: string | null;
      image: string | null | undefined;
      title: string | null | undefined;
      position: string | null | undefined;
      role: string;
  };
  courses: Course[];
};

import { QRCodeDisplay } from "@/components/attendance/qr-code-display";
import { cn } from "@/lib/utils";
import { 
  getCourseAttendanceMatrix, 
  completeSessionWeek, 
  getCurrentActiveSession 
} from "@/lib/actions/lecturer";
import { 
    Table, 
    TableBody, 
    TableCell, 
    TableHead, 
    TableHeader, 
    TableRow 
} from "@/components/ui/table";
import { Check, X, QrCode as QrCodeIcon } from "lucide-react";

interface AttendanceRecord {
  id: string;
  status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";
  studentId: string;
}

interface Student {
  id: string;
  user: {
      name: string | null;
      matricNumber: string | null;
      image: string | null;
  };
  attendanceStatus?: string;
}

interface AttendanceSession {
    id: string;
    courseId: string;
    week: number;
    date: string | Date;
    startTime: string | Date;
    endTime: string | Date;
    qrCode: string | null;
    isActive: boolean;
    isCompleted: boolean;
    completedAt: string | Date | null;
    course?: {
        code: string;
        title?: string;
    };
}

interface MatrixRow {
    studentId: string;
    name: string | null;
    matricNumber: string | null;
    records: Record<number, string>;
}

interface MatrixData {
    courseCode: string;
    courseTitle: string;
    totalWeeks: number;
    sessions: { id: string, week: number, isActive: boolean }[];
    matrix: MatrixRow[];
}


export function LecturerDashboardClient({ initialData }: { initialData: DashboardData }) {
  const { lecturer, courses } = initialData;
  // const [activeTab, setActiveTab] = useState("overview"); // Use or remove

  // Calculate some simple stats
  const totalCourses = courses.length;
  // Use a type for course with count
  const totalSessions = courses.reduce((acc: number, course: { _count?: { attendanceSessions?: number } }) => acc + (course._count?.attendanceSessions || 0), 0);
  
  // Get current session (mock or calculate)
  const currentSession = "2025/2026"; 

  const router = useRouter();
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [isEditCourseOpen, setIsEditCourseOpen] = useState(false);
  const [isDeleteCourseOpen, setIsDeleteCourseOpen] = useState(false);
  const [isCreateSessionOpen, setIsCreateSessionOpen] = useState(false);
  const [isManageSessionOpen, setIsManageSessionOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states (simplified for brevity, ideally use react-hook-form)
  const [newCourse, setNewCourse] = useState({ code: "", title: "", level: 100, semester: "FIRST" as "FIRST" | "SECOND", totalWeeks: 15, scheduledDays: [] as string[] });
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourseId, setDeletingCourseId] = useState<string | null>(null);

  const [newSession, setNewSession] = useState({ courseId: "", week: 1, startTime: "", endTime: "" });


  // Manage Session State
  const [selectedSession, setSelectedSession] = useState<AttendanceSession | null>(null);
  const [sessionStudents, setSessionStudents] = useState<Student[]>([]);

  // Manage Course Matrix State
  const [isManageCourseOpen, setIsManageCourseOpen] = useState(false);
  const [matrixData, setMatrixData] = useState<MatrixData | null>(null);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<AttendanceSession | null>(null);


  async function handleManageSession(sessionId: string) {
      try {
          setLoading(true);
          const data = await getSessionDetails(sessionId);
          setSelectedSession(data.session as unknown as AttendanceSession);
          setSessionStudents(prev => data.students.map((student: Student) => {
             const record = data.records.find((r: AttendanceRecord) => r.studentId === student.id);
             return {
                 id: student.id,
                 user: student.user,
                 attendanceStatus: record?.status || "NOT_MARKED",
                 recordId: record?.id
             };
          }));
          setIsManageSessionOpen(true);
      } catch {
          toast.error("Failed to load session details");
      } finally {
          setLoading(false);
      }
  }

  async function handleMarkAttendance(studentId: string, status: "PRESENT" | "ABSENT") {
      if (!selectedSession) return;
      try {
          // Optimistic update
          setSessionStudents(prev => prev.map(s => s.id === studentId ? { ...s, attendanceStatus: status } : s));
          
          await markAttendance(selectedSession.id, studentId, status, "MANUAL");
          toast.success(`Marked as ${status}`);
          
          // If matrix is open, refresh it
          if (activeCourseId) {
              loadMatrix(activeCourseId);
          }
      } catch {
          toast.error("Failed to mark attendance");
      }
  }

  const handleExportCSV = () => {
    if (!matrixData) return;
    const headers = ["Student Name", "Matric Number", ...Array.from({ length: matrixData.totalWeeks }).map((_, i) => `Week ${i + 1}`), "Attendance %"];
    const rows = matrixData.matrix.map(row => [
      `"${row.name}"`,
      `"${row.matricNumber}"`,
      ...Array.from({ length: matrixData.totalWeeks }).map((_, i) => row.records[i + 1] || "ABSENT"),
      `"${(row as any).attendanceRate}%"`
    ]);
    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${matrixData.courseCode}_attendance_report.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Attendance report exported!");
  };

  async function loadMatrix(courseId: string) {
      try {
          setLoading(true);
          const data = await getCourseAttendanceMatrix(courseId);
          setMatrixData(data as unknown as MatrixData);
          
          // Also get current active session for QR
          const activeSess = await getCurrentActiveSession(courseId);
          setActiveSession(activeSess as unknown as AttendanceSession);
          
          setActiveCourseId(courseId);
          setIsManageCourseOpen(true);
      } catch (error) {
          toast.error("Failed to load course data");
      } finally {
          setLoading(false);
      }
  }

  async function handleEndWeek() {
      if (!activeSession) return;
      try {
          setLoading(true);
          const result = await completeSessionWeek(activeSession.id);
          toast.success(`Week ${activeSession.week} completed!`);
          
          if (result.hasNext) {
              toast.info(`Next week session created.`);
              loadMatrix(activeCourseId!);
          } else {
              toast.success("All course weeks completed!");
              setIsManageCourseOpen(false);
          }
          router.refresh();
      } catch (error) {
          toast.error("Failed to complete week");
      } finally {
          setLoading(false);
      }
  }


  const handleCreateCourse = async () => {
    try {
      setLoading(true);
      await createCourse({
          ...newCourse,
          scheduledDays: newCourse.scheduledDays
      });
      toast.success("Course created successfully");
      setIsCreateCourseOpen(false);
      setNewCourse({ code: "", title: "", level: 100, semester: "FIRST", totalWeeks: 15, scheduledDays: [] });
      router.refresh();
    } catch (error: any) {
      console.error("Create course error:", error);
      toast.error(error.message || "Failed to create course.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;
    try {
        setLoading(true);
        await updateCourse(editingCourse.id, {
            code: editingCourse.code,
            title: editingCourse.title,
            level: editingCourse.level,
            semester: editingCourse.semester,
            totalWeeks: editingCourse.totalWeeks,
            scheduledDays: editingCourse.scheduledDays
        });
        toast.success("Course updated successfully");
        setIsEditCourseOpen(false);
        setEditingCourse(null);
        router.refresh();
    } catch {
        toast.error("Failed to update course");
    } finally {
        setLoading(false);
    }
  };

  const handleDeleteCourse = async () => {
      if (!deletingCourseId) return;
      try {
          setLoading(true);
          await deleteCourse(deletingCourseId);
          toast.success("Course deleted successfully");
          setIsDeleteCourseOpen(false);
          setDeletingCourseId(null);
          router.refresh();
      } catch {
          toast.error("Failed to delete course");
      } finally {
          setLoading(false);
      }
  };

  async function handleCreateSession() {
      try {
        setLoading(true);
        const start = new Date(`${format(new Date(), 'yyyy-MM-dd')}T${newSession.startTime}`);
        const end = new Date(`${format(new Date(), 'yyyy-MM-dd')}T${newSession.endTime}`);
        
        await createAttendanceSession(newSession.courseId, Number(newSession.week), start, end);
        toast.success("Attendance session created");
        setIsCreateSessionOpen(false);
      } catch (error) {
         if (error instanceof Error) {
            toast.error(error.message || "Failed to create session");
         } else {
             toast.error("Failed to create session");
         }
      } finally {
        setLoading(false);
      }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="border-b sticky top-0 bg-background/80 backdrop-blur-md z-30">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/20 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <span className="font-bold text-xl hidden md:inline-block">Trinity Attend</span>
          </div>

          <div className="flex items-center gap-4">
             <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground bg-secondary/50 px-3 py-1.5 rounded-full">
              <Calendar className="h-4 w-4" />
              <span>{currentSession} Session</span>
             </div>
             
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10 border-2 border-primary/10">
                    <AvatarImage src={lecturer.image || ""} alt={lecturer.name || ""} />
                    <AvatarFallback>{lecturer.name?.[0]}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                   <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{lecturer.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{lecturer.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
             </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary to-blue-600">Lecturer Dashboard</h1>
            <p className="text-muted-foreground mt-2 text-lg">Welcome back, {lecturer.title} {lecturer.name}. Manage your courses and track attendance effortlessly.</p>
          </div>
          <div className="flex flex-wrap gap-3">
             <Button className="h-11 px-6 shadow-lg shadow-primary/20 transition-all hover:shadow-primary/30" onClick={() => setIsCreateSessionOpen(true)}>
                <Plus className="mr-2 h-5 w-5" /> New Session
             </Button>
             <Button variant="outline" className="h-11 px-6 bg-background/50 backdrop-blur-sm" onClick={() => setIsCreateCourseOpen(true)}>
                <BookOpen className="mr-2 h-5 w-5" /> Add Course
             </Button>
          </div>
        </div>

        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="courses">My Courses</TabsTrigger>
            <TabsTrigger value="sessions">Active Sessions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
               {/* Stats Cards simplified */}
               <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Courses</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-bold">{totalCourses}</div></CardContent>
               </Card>
               <Card>
                <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Sessions</CardTitle></CardHeader>
                <CardContent><div className="text-2xl font-bold">{totalSessions}</div></CardContent>
               </Card>
            </div>
            
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
              <Card className="col-span-4">
                <CardHeader><CardTitle>Recent Courses</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {courses.map((course) => (
                       <div key={course.id} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center gap-4">
                             <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">{course.code.substring(0,3)}</div>
                             <div><p className="font-medium">{course.code}</p><p className="text-sm text-muted-foreground">{course.title}</p></div>
                          </div>
                          <Badge variant="secondary">{course.level}L</Badge>
                       </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="col-span-3">
                 <CardHeader><CardTitle>Academic Summary</CardTitle></CardHeader>
                 <CardContent className="space-y-6">
                    <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                        <p className="text-sm font-medium text-primary">Current Session</p>
                        <p className="text-2xl font-bold">{currentSession}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-xl bg-secondary/30 border border-secondary/20">
                            <p className="text-xs text-muted-foreground uppercase tracking-wider">Active Status</p>
                            <p className="text-lg font-bold text-green-600 dark:text-green-400">Online</p>
                        </div>
                        <div className="p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-600">
                             <p className="text-xs text-muted-foreground uppercase tracking-wider">Department</p>
                             <p className="text-sm font-bold truncate">Department Admin</p>
                        </div>
                    </div>
                 </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="courses">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                 <div><CardTitle>My Courses</CardTitle><CardDescription>Manage your courses</CardDescription></div>
                 <Button onClick={() => setIsCreateCourseOpen(true)}><Plus className="mr-2 h-4 w-4" /> Add Course</Button>
              </CardHeader>
              <CardContent>
                  <div className="space-y-2">
                    {courses.length === 0 ? <p className="text-muted-foreground">No courses found.</p> : courses.map(c => (
                        <div key={c.id} className="p-4 border rounded-lg flex justify-between items-center group hover:bg-muted/30 transition-colors">
                            <div><p className="font-bold">{c.code}</p><p className="text-sm text-muted-foreground">{c.title}</p></div>
                            <div className="flex items-center gap-4">
                                <div className="flex gap-2">
                                    <Badge>{c.semester}</Badge>
                                    <Badge variant="outline">{c.totalWeeks} Weeks</Badge>
                                </div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                        <DropdownMenuItem onClick={() => {
                                            loadMatrix(c.id);
                                        }}>
                                            <TrendingUp className="mr-2 h-4 w-4" /> Manage Course Session
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => {
                                            setEditingCourse(c);
                                            setIsEditCourseOpen(true);
                                        }}>
                                            <Pencil className="mr-2 h-4 w-4" /> Edit Details
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => {
                                            setDeletingCourseId(c.id);
                                            setIsDeleteCourseOpen(true);
                                        }}>
                                            <Trash2 className="mr-2 h-4 w-4" /> Delete Course
                                        </DropdownMenuItem>

                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    ))}
                  </div>
                </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="sessions">
            <Card>
                <CardHeader>
                    <CardTitle>Total Sessions</CardTitle>
                    <CardDescription>View and manage all your attendance sessions.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {courses.flatMap(c => c.attendanceSessions?.map((s: AttendanceSession) => ({...s, courseCode: c.code})) || []).map((session) => (
                             <div key={session.id} className="flex items-center justify-between p-4 border rounded-lg">
                                <div>
                                    <p className="font-bold">{session.courseCode} - Week {session.week}</p>
                                    <p className="text-sm text-muted-foreground">{format(new Date(session.startTime), "PPP p")} - {format(new Date(session.endTime), "p")}</p>
                                </div>
                                <Button size="sm" onClick={() => handleManageSession(session.id)}>Manage</Button>
                             </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Manage Course Dialog (Attendance Matrix) */}
        <Dialog open={isManageCourseOpen} onOpenChange={setIsManageCourseOpen}>
            <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden flex flex-col p-0">
                <DialogHeader className="p-6 border-b">
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle className="text-2xl font-black">{matrixData?.courseCode} Attendance Matrix</DialogTitle>
                            <DialogDescription>{matrixData?.courseTitle} &bull; {matrixData?.totalWeeks} Weeks Plan</DialogDescription>
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" className="rounded-xl gap-2 font-bold" onClick={handleExportCSV}>
                                <FileSpreadsheet className="h-4 w-4" /> Export Excel
                            </Button>
                            {activeSession && (
                                <Badge variant="default" className="bg-green-600 animate-pulse">Week {activeSession.week} Active</Badge>
                            )}
                        </div>
                    </div>
                </DialogHeader>

                <div className="flex-1 overflow-auto">
                    <div className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                            {activeSession ? (
                                <Card className="md:col-span-1 bg-primary/5 shadow-none border-dashed border-primary/20">
                                    <CardHeader className="pb-2 text-center">
                                        <CardTitle className="text-sm flex items-center justify-center gap-2">
                                            <QrCodeIcon className="h-4 w-4" /> Active QR Code (Week {activeSession.week})
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="flex flex-col items-center">
                                        <QRCodeDisplay value={activeSession.qrCode || ""} size={180} />
                                        <Button className="mt-4 w-full" variant="outline" onClick={handleEndWeek} disabled={loading}>
                                            End Class Week {activeSession.week}
                                        </Button>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card className="md:col-span-1 bg-muted/20 border-dashed flex flex-col items-center justify-center p-6 min-h-[250px]">
                                    <p className="text-muted-foreground text-center mb-4">No active session found for this week.</p>
                                    <Button onClick={() => setIsCreateSessionOpen(true)}>Start New Session</Button>
                                </Card>
                            )}

                            <Card className="md:col-span-2 border-none shadow-none bg-secondary/10">
                                <CardHeader><CardTitle className="text-lg">Quick Instructions</CardTitle></CardHeader>
                                <CardContent className="text-sm space-y-2">
                                    <p>&bull; The QR code above is for students to scan during Week {activeSession?.week || 'X'}.</p>
                                    <p>&bull; When the class is over, click <strong>End Class</strong> to rotate the QR code to the next week.</p>
                                    <p>&bull; You can manually mark a student present by clicking on an empty cell for the active week.</p>
                                    <p>&bull; Only enrolled students appear in this matrix.</p>
                                </CardContent>
                            </Card>
                        </div>

                        <div className="rounded-xl border bg-card overflow-hidden">
                            <Table>
                                <TableHeader className="bg-muted/50">
                                    <TableRow>
                                        <TableHead className="w-[200px] font-bold">Student Name</TableHead>
                                        <TableHead className="w-[150px] font-bold">Matric Number</TableHead>
                                        {Array.from({ length: matrixData?.totalWeeks || 0 }).map((_, i) => (
                                            <TableHead key={i} className="text-center font-bold px-2">W{i + 1}</TableHead>
                                        ))}
                                        <TableHead className="text-right font-bold pr-6">Attendance</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {matrixData?.matrix.map((row) => (
                                        <TableRow key={row.studentId}>
                                            <TableCell className="font-medium">{row.name}</TableCell>
                                            <TableCell className="font-mono text-xs text-muted-foreground">{row.matricNumber}</TableCell>
                                            {Array.from({ length: matrixData.totalWeeks }).map((_, i) => {
                                                const week = i + 1;
                                                const status = row.records[week];
                                                const isSessionActive = matrixData.sessions.find(s => s.week === week)?.isActive;
                                                
                                                return (
                                                    <TableCell key={week} className="text-center p-1">
                                                        <div 
                                                            className={cn(
                                                                "h-8 w-8 mx-auto rounded-lg flex items-center justify-center cursor-pointer transition-all border",
                                                                status === "PRESENT" 
                                                                    ? "bg-green-500/20 text-green-600 border-green-500/30 font-black shadow-sm" 
                                                                    : "bg-muted/5 text-muted-foreground/10 border-white/5 hover:border-green-500/30 hover:bg-green-500/5",
                                                                isSessionActive && "ring-2 ring-primary/20 scale-110 shadow-lg bg-white/5 border-primary/30"
                                                            )}
                                                            onClick={status !== "PRESENT" ? () => {
                                                                // Find the session ID for this week to mark attendance
                                                                const sessionId = matrixData.sessions.find(s => s.week === week)?.id;
                                                                if (sessionId) {
                                                                    const currentSess = selectedSession;
                                                                    setSelectedSession({ id: sessionId } as any);
                                                                    handleMarkAttendance(row.studentId, "PRESENT");
                                                                    setSelectedSession(currentSess);
                                                                } else {
                                                                    toast.error("No session found for this week.");
                                                                }
                                                            } : undefined}
                                                        >
                                                            {status === "PRESENT" && <Check className="h-4 w-4 stroke-[3px]" />}
                                                        </div>
                                                    </TableCell>
                                                );
                                            })}
                                            <TableCell className="text-right pr-6">
                                                <Badge className={cn(
                                                    "font-black rounded-lg",
                                                    (row as any).attendanceRate >= 70 ? "bg-green-500/10 text-green-500 hover:bg-green-500/20" : 
                                                    (row as any).attendanceRate >= 40 ? "bg-amber-500/10 text-amber-500 hover:bg-amber-500/20" : 
                                                    "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                                                )}>
                                                    {(row as any).attendanceRate}%
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {matrixData?.matrix.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={(matrixData?.totalWeeks || 0) + 2} className="text-center py-10 text-muted-foreground">
                                                No students enrolled in this course yet.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t bg-muted/30 flex justify-end">
                    <Button variant="outline" onClick={() => setIsManageCourseOpen(false)}>Close Matrix</Button>
                </div>
            </DialogContent>
        </Dialog>

        {/* Create Course Dialog */}
        <Dialog open={isCreateCourseOpen} onOpenChange={setIsCreateCourseOpen}>
            <DialogContent className="max-w-md">
                <DialogHeader><DialogTitle>Add New Course</DialogTitle></DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2"><Label>Course Code</Label><Input value={newCourse.code} onChange={e => setNewCourse({...newCourse, code: e.target.value})} placeholder="CSC 101" /></div>
                    <div className="grid gap-2"><Label>Title</Label><Input value={newCourse.title} onChange={e => setNewCourse({...newCourse, title: e.target.value})} placeholder="Introduction to CS" /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>Level</Label><Input type="number" value={newCourse.level} onChange={e => setNewCourse({...newCourse, level: Number(e.target.value)})} /></div>
                        <div className="grid gap-2"><Label>Total Weeks</Label><Input type="number" value={newCourse.totalWeeks} onChange={e => setNewCourse({...newCourse, totalWeeks: Number(e.target.value)})} /></div>
                    </div>
                    <div className="grid gap-2"><Label>Semester</Label>
                        <Select value={newCourse.semester} onValueChange={(v: "FIRST" | "SECOND") => setNewCourse({...newCourse, semester: v})}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="FIRST">First Semester</SelectItem>
                                <SelectItem value="SECOND">Second Semester</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label>Scheduled Days</Label>
                        <div className="flex flex-wrap gap-2">
                            {["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map(day => (
                                <Badge 
                                    key={day} 
                                    variant={newCourse.scheduledDays.includes(day) ? "default" : "outline"}
                                    className="cursor-pointer"
                                    onClick={() => {
                                        const days = newCourse.scheduledDays.includes(day) 
                                            ? newCourse.scheduledDays.filter(d => d !== day)
                                            : [...newCourse.scheduledDays, day];
                                        setNewCourse({...newCourse, scheduledDays: days});
                                    }}
                                >
                                    {day.charAt(0) + day.slice(1).toLowerCase()}
                                </Badge>
                            ))}
                        </div>
                    </div>
                </div>
                <Button onClick={handleCreateCourse} disabled={loading} className="w-full">{loading ? "Creating..." : "Create Course"}</Button>
            </DialogContent>
        </Dialog>


        {/* Edit Course Dialog */}
        <Dialog open={isEditCourseOpen} onOpenChange={setIsEditCourseOpen}>
            <DialogContent className="max-w-md">
                <DialogHeader><DialogTitle>Edit Course</DialogTitle></DialogHeader>
                {editingCourse && (
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2"><Label>Course Code</Label><Input value={editingCourse.code} onChange={e => setEditingCourse({...editingCourse, code: e.target.value})} /></div>
                        <div className="grid gap-2"><Label>Title</Label><Input value={editingCourse.title} onChange={e => setEditingCourse({...editingCourse, title: e.target.value})} /></div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2"><Label>Level</Label><Input type="number" value={editingCourse.level} onChange={e => setEditingCourse({...editingCourse, level: Number(e.target.value)})} /></div>
                            <div className="grid gap-2"><Label>Total Weeks</Label><Input type="number" value={editingCourse.totalWeeks} onChange={e => setEditingCourse({...editingCourse, totalWeeks: Number(e.target.value)})} /></div>
                        </div>
                         <div className="grid gap-2"><Label>Semester</Label>
                            <Select value={editingCourse.semester} onValueChange={(v: "FIRST" | "SECOND") => setEditingCourse({...editingCourse, semester: v})}>
                                <SelectTrigger><SelectValue /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="FIRST">First Semester</SelectItem>
                                    <SelectItem value="SECOND">Second Semester</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Scheduled Days</Label>
                            <div className="flex flex-wrap gap-2">
                                {["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map(day => (
                                    <Badge 
                                        key={day} 
                                        variant={editingCourse.scheduledDays?.includes(day) ? "default" : "outline"}
                                        className="cursor-pointer"
                                        onClick={() => {
                                            const days = editingCourse.scheduledDays?.includes(day) 
                                                ? editingCourse.scheduledDays.filter(d => d !== day)
                                                : [...(editingCourse.scheduledDays || []), day];
                                            setEditingCourse({...editingCourse, scheduledDays: days});
                                        }}
                                    >
                                        {day.charAt(0) + day.slice(1).toLowerCase()}
                                    </Badge>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                <Button onClick={handleUpdateCourse} disabled={loading} className="w-full">{loading ? "Saving..." : "Save Changes"}</Button>
            </DialogContent>
        </Dialog>


        {/* Delete Course Dialog */}
        <Dialog open={isDeleteCourseOpen} onOpenChange={setIsDeleteCourseOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Delete Course</DialogTitle>
                    <DialogDescription>
                        Are you sure you want to delete this course? This action cannot be undone and will remove all associated sessions and attendance records.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsDeleteCourseOpen(false)}>Cancel</Button>
                    <Button variant="destructive" onClick={handleDeleteCourse} disabled={loading}>{loading ? "Deleting..." : "Delete Course"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

         {/* Create Session Dialog */}
         <Dialog open={isCreateSessionOpen} onOpenChange={setIsCreateSessionOpen}>
            <DialogContent>
                <DialogHeader><DialogTitle>New Attendance Session</DialogTitle></DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2"><Label>Course</Label>
                        <Select value={newSession.courseId} onValueChange={v => setNewSession({...newSession, courseId: v})}>
                            <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                            <SelectContent>
                                {courses.map(c => <SelectItem key={c.id} value={c.id}>{c.code}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2"><Label>Week</Label><Input type="number" value={newSession.week} onChange={e => setNewSession({...newSession, week: Number(e.target.value)})} /></div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2"><Label>Start Time</Label><Input type="time" value={newSession.startTime} onChange={e => setNewSession({...newSession, startTime: e.target.value})} /></div>
                        <div className="grid gap-2"><Label>End Time</Label><Input type="time" value={newSession.endTime} onChange={e => setNewSession({...newSession, endTime: e.target.value})} /></div>
                    </div>
                </div>
                <Button onClick={handleCreateSession} disabled={loading}>{loading ? "Creating..." : "Create Session"}</Button>
            </DialogContent>
        </Dialog>

        {/* Manage Session Dialog */}
        <Dialog open={isManageSessionOpen} onOpenChange={setIsManageSessionOpen}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden flex flex-col p-0">
                <DialogHeader className="p-6 pb-0">
                    <div className="flex items-center justify-between">
                        <div>
                            <DialogTitle className="text-2xl">Manage Attendance</DialogTitle>
                            <CardDescription className="mt-1">
                                {selectedSession?.course?.code} &bull; Week {selectedSession?.week} &bull; {selectedSession ? format(new Date(selectedSession.startTime), "PPP") : ""}
                            </CardDescription>
                        </div>
                        <Badge variant="outline" className="h-6">{selectedSession?.course?.code}</Badge>
                    </div>
                </DialogHeader>
                
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-primary/5 border border-primary/10 p-4 rounded-xl">
                            <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">QR Code Secret</p>
                            <div className="flex items-center justify-between gap-2">
                                <code className="text-sm font-mono bg-background/50 px-2 py-1 rounded border overflow-hidden truncate">{selectedSession?.qrCode}</code>
                                <Button variant="ghost" size="sm" className="shrink-0 h-8" onClick={() => {
                                    navigator.clipboard.writeText(selectedSession?.qrCode || "");
                                    toast.success("Copied to clipboard");
                                }}>Copy</Button>
                            </div>
                        </div>
                        <div className="bg-secondary/20 border border-secondary/30 p-4 rounded-xl flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Attended</p>
                                <p className="text-2xl font-bold">{sessionStudents.filter(s => s.attendanceStatus === "PRESENT").length} / {sessionStudents.length}</p>
                            </div>
                            <div className="h-10 w-10 rounded-full bg-background flex items-center justify-center border shadow-sm">
                                <TrendingUp className="h-5 w-5 text-primary" />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-bold text-lg">Student Attendance</h3>
                            <span className="text-xs text-muted-foreground">{sessionStudents.length} Students Total</span>
                        </div>
                        <div className="grid gap-2">
                            {sessionStudents.length === 0 ? (
                                <div className="text-center py-10 bg-muted/20 rounded-xl border-2 border-dashed">
                                    <p className="text-muted-foreground">No students found for this course level.</p>
                                </div>
                            ) : (
                                sessionStudents.map(student => (
                                    <div key={student.id} className="flex items-center justify-between p-3 border rounded-xl hover:bg-muted/30 transition-all group">
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-10 w-10 border-2 border-background shadow-sm">
                                                <AvatarImage src={student.user?.image || ""} />
                                                <AvatarFallback className="bg-primary/10 text-primary">{student.user?.name?.[0]}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="text-sm font-semibold">{student.user?.name}</p>
                                                <p className="text-xs text-muted-foreground font-mono">{student.user?.matricNumber}</p>
                                            </div>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button 
                                                size="sm" 
                                                variant={student.attendanceStatus === "PRESENT" ? "default" : "outline"}
                                                className={`h-9 px-3 transition-all ${student.attendanceStatus === "PRESENT" ? "bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-500/20" : "hover:border-green-500 hover:text-green-600"}`}
                                                onClick={() => handleMarkAttendance(student.id, "PRESENT")}
                                            >
                                                Present
                                            </Button>
                                            <Button 
                                                size="sm" 
                                                variant={student.attendanceStatus === "ABSENT" ? "destructive" : "outline"}
                                                className="h-9 px-3 transition-all"
                                                onClick={() => handleMarkAttendance(student.id, "ABSENT")}
                                            >
                                                Absent
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
                <div className="p-6 bg-muted/10 border-t flex justify-end">
                    <Button variant="outline" onClick={() => setIsManageSessionOpen(false)}>Close Management</Button>
                </div>
            </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

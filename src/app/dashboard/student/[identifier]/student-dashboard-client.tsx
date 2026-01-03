"use client";

import { useState } from "react";
import { 
  GraduationCap, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  LogOut,
  QrCode,
  LayoutDashboard, 
  History as HistoryIcon,
  Settings,
  Plus,
  TrendingUp,
  Activity,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { QRScannerModal } from "@/components/dashboard/qr-scanner-modal";
import { MobileNavbar } from "@/components/dashboard/mobile-navbar";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { getAvailableCourses, registerForCourse } from "@/lib/actions/student";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface DashboardData {
  profile: {
    user: {
      name: string;
      matricNumber: string | null;
    };
    department: {
      name: string;
    };
    faculty: {
      name: string;
    };
    currentLevel: number;
    currentSemester: string;
    status: string;
    academicSession: string;
    semestersRemaining: number;
  };
  courseStats: Array<{
    id: string;
    code: string;
    title: string;
    percentage: number;
    attendedSessions: number;
    totalSessions: number;
  }>;
  overallAttendance: number;
  attendanceHistory: Array<{
    id: string;
    courseCode: string;
    courseTitle: string;
    week: number;
    status: string;
    date: Date;
    method: string;
  }>;
}

export function StudentDashboardClient({ initialData }: { initialData: DashboardData }) {
  const [data] = useState<DashboardData>(initialData);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const router = useRouter();

  const handleRefresh = async () => {
    router.refresh(); // Trigger server-side refresh
  };

  const { profile, courseStats, overallAttendance } = data;
  const [availableCourses, setAvailableCourses] = useState<any[]>([]);
  const [isPickupOpen, setIsPickupOpen] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const loadAvailableCourses = async () => {
      try {
          const courses = await getAvailableCourses();
          setAvailableCourses(courses);
      } catch (err) {
          console.error(err);
      }
  };

  const handleRegister = async (courseId: string) => {
      try {
          setIsRegistering(true);
          const res = await registerForCourse(courseId);
          if (res.success) {
              toast.success("Successfully enrolled!");
              setIsPickupOpen(false);
              handleRefresh();
          }
      } catch (err: any) {
          toast.error(err.message || "Failed to enroll");
      } finally {
          setIsRegistering(false);
      }
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground font-sans overflow-hidden">
      <MobileNavbar />
      
      {/* QR Scanner Modal */}
      <QRScannerModal 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
        onSuccess={handleRefresh}
      />
      
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-64 flex-col border-r border-white/5 bg-card/30 backdrop-blur-xl relative z-10">
        <div className="p-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white font-black text-xl shadow-lg shadow-primary/20 mb-8">
            TA
          </div>
          <nav className="space-y-2">
            <NavItem icon={<LayoutDashboard className="h-5 w-5" />} label="Overview" active={activeTab === "overview"} onClick={() => setActiveTab("overview")} />
            <NavItem icon={<HistoryIcon className="h-5 w-5" />} label="History" active={activeTab === "history"} onClick={() => setActiveTab("history")} />
            <NavItem icon={<BookOpen className="h-5 w-5" />} label="My Courses" active={activeTab === "courses"} onClick={() => setActiveTab("courses")} />
            <NavItem icon={<Settings className="h-5 w-5" />} label="Settings" active={activeTab === "settings"} onClick={() => setActiveTab("settings")} />
          </nav>
        </div>
        <div className="mt-auto p-6 border-t border-white/5">
          <button className="flex items-center gap-3 text-muted-foreground hover:text-destructive transition-colors w-full font-bold">
            <LogOut className="h-5 w-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-y-auto custom-scrollbar pt-20 md:pt-0">
        {/* Decorative Blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-secondary/5 rounded-full blur-[120px] translate-y-1/2 -translate-x-1/2 pointer-events-none" />

        {/* Header */}
        <header className="p-6 md:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between relative z-10 gap-4">
          <div>
            <motion.h1 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-3xl font-black tracking-tight"
            >
              Welcome, <span className="text-gradient">{(profile.user.name).split(' ')[0]}</span>!
            </motion.h1>
            <p className="text-muted-foreground font-medium">Here&apos;s your academic progress for today.</p>
          </div>
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <Button 
              onClick={() => setIsScannerOpen(true)}
              className="rounded-2xl h-12 px-6 font-black shadow-xl shadow-primary/20 bg-brand hover:shadow-2xl hover:scale-105 transition-all gap-2 w-full sm:w-auto"
            >
              <QrCode className="h-5 w-5" />
              Scan Attendance
            </Button>
          </div>
        </header>

        <section className="p-6 md:p-8 space-y-8 relative z-10 pb-20">
          {activeTab === "overview" && (
            <div className="space-y-8">
                {/* Overview Content */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <StatCard icon={<TrendingUp className="h-5 w-5 text-blue-400" />} label="Overall Attendance" value={`${overallAttendance}%`} subtext="Average across courses" />
                    <StatCard icon={<GraduationCap className="h-5 w-5 text-indigo-400" />} label="Level" value={`${profile.currentLevel}L`} subtext={profile.department.name} />
                    <StatCard icon={<Calendar className="h-5 w-5 text-cyan-400" />} label="Semester" value={profile.currentSemester} subtext="Academic Calendar" />
                    <StatCard icon={<Activity className="h-5 w-5 text-blue-500" />} label="Status" value={profile.status} subtext="Standing" />
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <Card className="lg:col-span-2 glass-card rounded-[2.5rem] border-none shadow-2xl">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                        <div>
                            <CardTitle className="text-xl font-black">Course Progress</CardTitle>
                            <CardDescription className="font-medium text-blue-400/80">Monitor your attendance levels for your current semester</CardDescription>
                        </div>
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="rounded-xl border-blue-500/20 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400 font-bold gap-2"
                            onClick={() => {
                                loadAvailableCourses();
                                setIsPickupOpen(true);
                            }}
                        >
                            <Plus className="h-4 w-4" /> Pick Courses
                        </Button>
                    </CardHeader>
                    <CardContent className="space-y-6 pt-2">
                        {courseStats.length > 0 ? (
                        courseStats.map((course, idx) => (
                            <motion.div key={course.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }} className="space-y-3">
                            <div className="flex items-center justify-between font-bold">
                                <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 text-sm font-black">
                                    {course.code.slice(-3)}
                                </div>
                                <div>
                                    <div className="text-sm uppercase text-muted-foreground tracking-widest">{course.code}</div>
                                    <div className="text-base">{course.title}</div>
                                </div>
                                </div>
                                <div className="text-right">
                                <div className="text-lg font-black text-blue-400">{course.percentage}%</div>
                                <div className="text-xs text-muted-foreground">{course.attendedSessions}/{course.totalSessions} Sessions</div>
                                </div>
                            </div>
                            <Progress value={course.percentage} className="h-2 rounded-full bg-blue-900/20 shadow-inner" />
                            </motion.div>
                        ))
                        ) : (
                        <div className="text-center py-12 text-muted-foreground font-bold">No courses found for your current level/semester.</div>
                        )}
                    </CardContent>
                    </Card>

                    <div className="space-y-8">
                         <Card className="glass-card rounded-[2.5rem] border-none shadow-2xl bg-gradient-to-br from-blue-600/20 to-transparent">
                            <CardHeader><CardTitle className="text-xl font-black">Academic Standing</CardTitle></CardHeader>
                            <CardContent className="space-y-6">
                             <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center"><CheckCircle2 className="h-6 w-6 text-blue-400" /></div>
                                <div><div className="font-black">Active Session</div><div className="text-sm text-blue-200/60 font-medium font-serif italic">{profile.academicSession} Calendar</div></div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center"><Clock className="h-6 w-6 text-blue-400" /></div>
                                <div><div className="font-black">Time to Final</div><div className="text-sm text-blue-200/60 font-medium font-serif italic">{profile.semestersRemaining} Semesters Remaining</div></div>
                            </div>
                            </CardContent>
                        </Card>
                        <Card className="glass-card rounded-[2.5rem] border-none shadow-2xl overflow-hidden relative group">
                             <div className="absolute inset-0 bg-brand opacity-0 group-hover:opacity-10 transition-opacity" />
                             <CardHeader className="text-center pb-2"><CardTitle className="text-sm font-bold uppercase tracking-widest text-muted-foreground">My Profile</CardTitle></CardHeader>
                             <CardContent className="flex flex-col items-center pb-8">
                                <div className="h-24 w-24 rounded-[2rem] bg-gradient-to-br from-blue-400 to-indigo-600 p-1 mb-4 shadow-xl">
                                    <div className="w-full h-full rounded-[1.8rem] bg-card flex items-center justify-center font-black text-3xl text-gradient">{(profile.user.name).charAt(0)}</div>
                                </div>
                                <div className="text-xl font-black">{profile.user.name}</div>
                                <div className="text-sm font-bold text-muted-foreground">{profile.user.matricNumber}</div>
                                <div className="mt-4 px-4 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-black border border-blue-500/20 uppercase tracking-tighter">{profile.faculty.name}</div>
                             </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
          )}

          {activeTab === "history" && (
             <div className="space-y-6">
                 <h2 className="text-2xl font-black tracking-tight">Attendance History</h2>
                 <div className="grid gap-4">
                     {data.attendanceHistory?.length > 0 ? data.attendanceHistory.map((record) => (
                         <motion.div key={record.id} initial={{opacity: 0, y: 10}} animate={{opacity: 1, y: 0}} className="glass-card p-6 rounded-[2rem] flex items-center justify-between">
                             <div className="flex items-center gap-4">
                                 <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center font-bold", 
                                     record.status === "PRESENT" ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400")}>
                                     {record.status === "PRESENT" ? "P" : "A"}
                                 </div>
                                 <div>
                                     <h3 className="font-bold">{record.courseCode} - Week {record.week}</h3>
                                     <p className="text-sm text-muted-foreground">{record.courseTitle}</p>
                                 </div>
                             </div>
                             <div className="text-right">
                                 <div className="font-medium text-sm">{new Date(record.date).toLocaleDateString()}</div>
                                 <div className="text-xs text-muted-foreground">{new Date(record.date).toLocaleTimeString()}</div>
                             </div>
                         </motion.div>
                     )) : (
                         <div className="text-center py-12 text-muted-foreground">No attendance records found.</div>
                     )}
                 </div>
             </div>
          )}
        </section>
        
        {/* Course Pickup Dialog */}
        <Dialog open={isPickupOpen} onOpenChange={setIsPickupOpen}>
            <DialogContent className="glass-card border-none rounded-[2rem] max-w-lg max-h-[80vh] overflow-hidden flex flex-col">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-black">Available Courses</DialogTitle>
                    <DialogDescription className="font-medium">
                        Showing courses from 100L up to your level ({profile.currentLevel}L)
                    </DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4 py-4">
                    {availableCourses.length > 0 ? availableCourses.map((course) => {
                        const isEnrolled = courseStats.some(c => c.id === course.id);
                        return (
                            <div key={course.id} className="p-4 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-between hover:bg-white/10 transition-colors">
                                <div>
                                    <h4 className="font-black text-sm text-blue-400 uppercase tracking-widest">{course.code}</h4>
                                    <p className="font-bold">{course.title}</p>
                                    <p className="text-xs text-muted-foreground">{course.level}L &bull; {course.semester} Semester</p>
                                </div>
                                <Button 
                                    disabled={isEnrolled || isRegistering}
                                    onClick={() => handleRegister(course.id)}
                                    className={cn("rounded-2xl font-black", isEnrolled ? "bg-green-500/20 text-green-400 hover:bg-green-500/20" : "bg-brand")}
                                >
                                    {isEnrolled ? "Enrolled" : "Join"}
                                </Button>
                            </div>
                        );
                    }) : (
                        <div className="text-center py-10 text-muted-foreground font-medium italic">No courses available for your level or department.</div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button onClick={onClick} className={cn(
      "w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold transition-all",
      active 
        ? "bg-brand text-white shadow-lg shadow-primary/20" 
        : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
    )}>
      {icon}
      {label}
    </button>
  );
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode, label: string, value: string, subtext: string }) {
  return (
    <Card className="glass-card rounded-[2.5rem] border-none shadow-xl hover:scale-[1.02] transition-transform duration-300">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="h-10 w-10 rounded-xl bg-white/5 flex items-center justify-center">
            {icon}
          </div>
          <div className="text-xs font-black uppercase tracking-widest text-muted-foreground">{label}</div>
        </div>
        <div className="text-3xl font-black mb-1">{value}</div>
        <div className="text-xs text-muted-foreground font-medium truncate">{subtext}</div>
      </CardContent>
    </Card>
  );
}

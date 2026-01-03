import { getStudentDashboardData } from "@/lib/actions/student";
import { StudentDashboardClient } from "./student-dashboard-client";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { createSlug } from "@/lib/utils";

export default async function StudentDashboardPage({ params }: { params: Promise<{ identifier: string }> }) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login");
  }

  const { identifier } = await params;
  const user = session.user;
  const expectedSlug = `${createSlug(user.name)}-${user.id}`;

  // Security & UX: Ensure the URL matches the logged-in student.
  // Redirect to correct URL if it doesn't match.
  if (identifier !== expectedSlug) {
    redirect(`/dashboard/student/${expectedSlug}`);
  }

  try {
    const data = await getStudentDashboardData();
    return <StudentDashboardClient initialData={data} />;
  } catch (error) {
    console.error("Dashboard data fetch error:", error);
    // You might want a better error page here
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
        <h1 className="text-2xl font-bold text-destructive mb-4">Dashboard Error</h1>
        <p className="text-muted-foreground mb-6">We encountered an issue loading your dashboard. This might be due to a temporary database sync issue.</p>
        <div className="bg-card/50 p-4 rounded-xl border border-white/5 max-w-md overflow-auto mb-8">
           <code className="text-xs text-left block text-muted-foreground">
             {error instanceof Error ? error.message : "Internal Server Error"}
           </code>
        </div>
        <p className="text-xs text-muted-foreground">Please try refreshing page or contact support if the issue persists.</p>
      </div>
    );
  }
}

"use server";

import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { getLecturerDashboardData } from "@/lib/actions/lecturer";
import { LecturerDashboardClient } from "./lecturer-dashboard-client";
import { createSlug } from "@/lib/utils";

export default async function LecturerDashboard({
  params,
}: {
  params: Promise<{ identifier: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers() // Use await headers()
  });

  if (!session) {
    redirect("/login/lecturer");
  }

  if (session.user.role !== "LECTURER") {
    redirect("/dashboard");
  }

  const { identifier } = await params;
  const userId = session.user.id;
  
  // Construct the expected identifier
  const slug = createSlug(session.user.name);
  const expectedIdentifier = `${slug}-${userId}`;

  // strict check might be annoying if name changes, but good for security/canonical URLs.
  // If they don't match, we SHOULD redirect to the correct one so the URL is always clean.
  if (identifier !== expectedIdentifier) {
     redirect(`/dashboard/lecturer/${expectedIdentifier}`);
  }

  try {
    const data = await getLecturerDashboardData();
    return <LecturerDashboardClient initialData={data} />;
  } catch (error) {
    // If profile not found, maybe redirect to setup?
    console.error("Lecturer dashboard error:", error);
    // return <LecturerSetupRedirect />; // Or similar
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="text-center max-w-sm">
          <h1 className="text-2xl font-black text-destructive mb-2">Sync Error</h1>
           {/* If profile is missing, we might want to prompt them to complete setup */}
          <p className="text-muted-foreground font-medium mb-6">Unable to load your academic profile. </p>
        </div>
      </div>
    );
  }
}

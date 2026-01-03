import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { createSlug } from "@/lib/utils";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session) {
    redirect("/login");
  }

  const { user } = session;

  if (user.role === "STUDENT") {
    const slug = createSlug(user.name);
    redirect(`/dashboard/student/${slug}-${user.id}`);
  }

  if (user.role === "LECTURER") {
    const slug = createSlug(user.name);
    redirect(`/dashboard/lecturer/${slug}-${user.id}`);
  }

  // Fallback for ADMIN or unknown roles
  return (
    <div className="container py-10">
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p>Welcome, {user.name}. Your role is {user.role}.</p>
    </div>
  );
}

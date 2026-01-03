"use client";

import Link from "next/link";
import { 
  Card, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { GraduationCap, School, ChevronLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden bg-background">
      {/* Background elements */}
      <div className="absolute top-0 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-0 -right-20 w-96 h-96 bg-secondary/10 rounded-full blur-[100px] animate-pulse delay-1000" />

      <Link
        href="/"
        className="absolute left-6 top-6 flex items-center gap-2 group text-muted-foreground hover:text-primary transition-colors font-semibold"
      >
        <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
        Back to Home
      </Link>

      <div className="w-full max-w-2xl relative z-10">
        <div className="text-center mb-12">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white font-black text-2xl shadow-xl shadow-primary/20 mb-6 mx-auto">
            TA
          </div>
          <h1 className="text-4xl font-black tracking-tight mb-4">Welcome Back</h1>
          <p className="text-muted-foreground text-lg font-medium">Select your portal to continue your academic work</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <RoleCard
            href="/login/student"
            icon={<GraduationCap className="h-8 w-8" />}
            title="Student Portal"
            description="Access your attendance history, scan sessions, and track your graduation path."
            color="bg-primary/10 text-primary"
            tag="2201..."
          />

          <RoleCard
            href="/login/lecturer"
            icon={<School className="h-8 w-8" />}
            title="Lecturer Portal"
            description="Manage your courses, initiate attendance sessions, and view student engagement."
            color="bg-brand/10 text-brand font-black"
            tag="Staff ID"
          />
        </div>

        <p className="mt-12 text-center font-bold text-muted-foreground">
          Don&apos;t have an account yet?{" "}
          <Link href="/signup" className="text-primary hover:underline transition-all">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

function RoleCard({
  href,
  icon,
  title,
  description,
  color,
  tag
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  tag: string;
}) {
  return (
    <Link href={href} className="group block h-full">
      <Card className="glass-card h-full rounded-[2.5rem] border-none p-4 transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-2xl group-hover:shadow-primary/10">
        <CardHeader className="p-8">
          <div className="flex justify-between items-start mb-8">
            <div className={cn("flex h-16 w-16 items-center justify-center rounded-2xl transition-transform group-hover:scale-110", color)}>
              {icon}
            </div>
            <div className="px-3 py-1 bg-muted/50 rounded-full text-[10px] font-black uppercase tracking-widest text-muted-foreground">
              {tag}
            </div>
          </div>
          <CardTitle className="text-2xl font-black mb-3 group-hover:text-primary transition-colors">
            {title}
          </CardTitle>
          <CardDescription className="text-base font-medium leading-relaxed text-muted-foreground">
            {description}
          </CardDescription>
          <div className="mt-8 flex items-center gap-2 text-primary font-bold opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0">
            Sign In <ArrowRight className="h-4 w-4" />
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}

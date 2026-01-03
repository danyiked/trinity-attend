"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, Eye, EyeOff, ChevronLeft, School, MapPin, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { lecturerSignupSchema, type LecturerSignupInput } from "@/lib/validations/auth";
import { getFaculties, getDepartments } from "@/lib/actions/academic";
import { registerLecturer } from "@/lib/actions/auth";

export default function LecturerSignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [faculties, setFaculties] = useState<{ id: string; name: string }[]>([]);
  const [departments, setDepartments] = useState<{ id: string; name: string }[]>([]);

  const form = useForm<LecturerSignupInput>({
    resolver: zodResolver(lecturerSignupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      gender: "MALE",
      lecturerTitle: "",
      position: "",
      facultyId: "",
      departmentId: "",
    },
  });

  const selectedFacultyId = form.watch("facultyId");

  useEffect(() => {
    async function loadFaculties() {
      try {
        const data = await getFaculties();
        setFaculties(data);
      } catch {
        toast.error("Failed to load faculties");
      }
    }
    loadFaculties();
  }, []);

  useEffect(() => {
    async function loadDepartments() {
      if (selectedFacultyId) {
        try {
          const data = await getDepartments(selectedFacultyId);
          setDepartments(data);
          form.setValue("departmentId", "");
        } catch {
          toast.error("Failed to load departments");
        }
      } else {
        setDepartments([]);
      }
    }
    loadDepartments();
  }, [selectedFacultyId, form]);

  const onSubmit = async (data: LecturerSignupInput) => {
    setLoading(true);
    try {
      const result = await registerLecturer(data);
      if (result.success) {
        toast.success("Welcome, Educator! Your account is created. Please verify your email.");
        router.push("/login/lecturer");
      } else {
        toast.error(result.error || "Registration failed");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 py-20 overflow-hidden bg-background">
      {/* Background blobs */}
      <div className="absolute top-0 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-0 -left-20 w-96 h-96 bg-secondary/10 rounded-full blur-[100px] animate-pulse delay-1000" />

      <Link
        href="/signup"
        className="absolute left-6 top-6 flex items-center gap-2 group text-muted-foreground hover:text-primary transition-colors font-semibold z-20"
      >
        <ChevronLeft className="h-5 w-5 transition-transform group-hover:-translate-x-1" />
        Back
      </Link>

      <div className="w-full max-w-2xl relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-brand text-white font-black text-2xl shadow-xl shadow-primary/20 mb-6 mx-auto">
            <School className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight mb-2">Lecturer Registration</h1>
          <p className="text-muted-foreground font-medium">Join our network of elite academic professionals</p>
        </div>

        <Card className="glass-card rounded-[2.5rem] border-none shadow-2xl">
          <CardHeader className="pt-8 px-8 border-b border-white/10 mx-4">
            <CardTitle className="text-xl font-black flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              Institutional Credentials
            </CardTitle>
            <CardDescription className="font-medium">Enter your professional details for verification.</CardDescription>
          </CardHeader>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardContent className="space-y-8 px-8 py-8">
              {/* Personal Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="font-bold ml-1">Title</Label>
                  <Select
                    onValueChange={(value) => form.setValue("lecturerTitle", value)}
                    defaultValue={form.getValues("lecturerTitle")}
                    disabled={loading}
                  >
                    <SelectTrigger className="h-12 rounded-xl border-2">
                      <SelectValue placeholder="e.g. Dr." />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="Mr.">Mr.</SelectItem>
                      <SelectItem value="Mrs.">Mrs.</SelectItem>
                      <SelectItem value="Ms.">Ms.</SelectItem>
                      <SelectItem value="Dr.">Dr.</SelectItem>
                      <SelectItem value="Prof.">Prof.</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.lecturerTitle && (
                    <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.lecturerTitle.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name" className="font-bold ml-1">Full Name</Label>
                  <Input
                    id="name"
                    placeholder="Enter your name"
                    className="h-12 rounded-xl border-2 focus-visible:ring-brand"
                    disabled={loading}
                    {...form.register("name")}
                  />
                  {form.formState.errors.name && (
                    <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.name.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="email" className="font-bold ml-1">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="lecturer@university.edu"
                    className="h-12 rounded-xl border-2 focus-visible:ring-brand"
                    disabled={loading}
                    {...form.register("email")}
                  />
                  {form.formState.errors.email && (
                    <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.email.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender" className="font-bold ml-1">Gender</Label>
                  <Select
                    onValueChange={(value) => form.setValue("gender", value as LecturerSignupInput["gender"])}
                    defaultValue={form.getValues("gender")}
                    disabled={loading}
                  >
                    <SelectTrigger className="h-12 rounded-xl border-2">
                      <SelectValue placeholder="Select Gender" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="MALE">Male</SelectItem>
                      <SelectItem value="FEMALE">Female</SelectItem>
                      <SelectItem value="OTHER">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.gender && (
                    <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.gender.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="position" className="font-bold ml-1">Current Position</Label>
                  <Input
                    id="position"
                    placeholder="e.g. Senior Lecturer"
                    className="h-12 rounded-xl border-2 focus-visible:ring-brand"
                    disabled={loading}
                    {...form.register("position")}
                  />
                  {form.formState.errors.position && (
                    <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.position.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password" title="Password" className="font-bold ml-1">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      className="h-12 rounded-xl border-2 pr-12 focus-visible:ring-brand"
                      placeholder="Min. 8 chars"
                      disabled={loading}
                      {...form.register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                  {form.formState.errors.password && (
                    <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.password.message}</p>
                  )}
                </div>
              </div>

              {/* Academic Placement */}
              <div className="space-y-6 pt-4">
                <div className="flex items-center gap-2 font-black text-lg border-b border-white/10 pb-2 mx-1">
                  <MapPin className="h-5 w-5 text-primary" />
                  Academic Placement
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="font-bold ml-1">Faculty</Label>
                    <Select
                      onValueChange={(value) => form.setValue("facultyId", value)}
                      value={selectedFacultyId}
                      disabled={loading || faculties.length === 0}
                    >
                      <SelectTrigger className="h-12 rounded-xl border-2">
                        <SelectValue placeholder="Select faculty" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {faculties.map((f) => (
                          <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="font-bold ml-1">Department</Label>
                    <Select
                      onValueChange={(value) => form.setValue("departmentId", value)}
                      value={form.watch("departmentId")}
                      disabled={loading || !selectedFacultyId || departments.length === 0}
                    >
                      <SelectTrigger className="h-12 rounded-xl border-2">
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {departments.map((d) => (
                          <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.departmentId && (
                      <p className="text-xs font-bold text-destructive ml-1">{form.formState.errors.departmentId.message}</p>
                    )}
                  </div>
                </div>
              </div>

              <Button className="w-full h-14 rounded-2xl font-black text-lg shadow-xl shadow-primary/20 mt-8" type="submit" disabled={loading}>
                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Complete Registration"}
              </Button>
            </CardContent>
          </form>
        </Card>

        <p className="mt-10 text-center font-bold text-muted-foreground">
          Administrative error? <Link href="/login" className="text-primary hover:underline transition-all">Go back to Login</Link>
        </p>
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, ArrowLeft } from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/lib/validations/auth";
import { z } from "zod";
import { getEmailByMatricNumber } from "@/lib/actions/auth";
import { authClient } from "@/lib/auth-client";

const matricSchema = z.object({
  matricNumber: z.string().length(10, "Matric number must be 10 digits"),
});

type MatricInput = z.infer<typeof matricSchema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const teacherForm = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const studentForm = useForm<MatricInput>({
    resolver: zodResolver(matricSchema),
    defaultValues: { matricNumber: "" },
  });

  const onTeacherSubmit = async (data: ForgotPasswordInput) => {
    setLoading(true);
    try {
      // Try Better Auth first
      try {
        // @ts-expect-error - forgetPassword method exists on the client at runtime
        const { error } = await authClient.forgetPassword({
          email: data.email,
          redirectTo: "/reset-password",
        });

        if (!error) {
          setEmailSent(true);
          toast.success("Reset link sent to your email!");
          return;
        }
        
        console.log("Better Auth forgetPassword failed, trying direct method:", error);
      } catch (betterAuthError) {
        console.log("Better Auth error, falling back to direct email:", betterAuthError);
      }
      
      // Fallback to direct email service
      const { sendPasswordResetEmailDirect } = await import("@/lib/actions/email");
      const result = await sendPasswordResetEmailDirect(data.email);
      
      if (result.success) {
        setEmailSent(true);
        toast.success("Reset link sent! Check your email and terminal.");
      } else {
        toast.error(result.error || "Failed to send reset link");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const onStudentSubmit = async (data: MatricInput) => {
    setLoading(true);
    try {
      const email = await getEmailByMatricNumber(data.matricNumber);
      
      if (!email) {
        toast.error("No account found with this matric number");
        return;
      }

      // Try Better Auth first
      try {
        // @ts-expect-error - forgetPassword method exists on the client at runtime
        const { error } = await authClient.forgetPassword({
          email,
          redirectTo: "/reset-password",
        });

        if (!error) {
          setEmailSent(true);
          toast.success(`Reset link sent to your registered email!`);
          return;
        }
        
        console.log("Better Auth forgetPassword failed, trying direct method:", error);
      } catch (betterAuthError) {
        console.log("Better Auth error, falling back to direct email:", betterAuthError);
      }

      // Fallback to direct email service
      const { sendPasswordResetEmailDirect } = await import("@/lib/actions/email");
      const result = await sendPasswordResetEmailDirect(email);
      
      if (result.success) {
        setEmailSent(true);
        toast.success("Reset link sent! Check your email and terminal.");
      } else {
        toast.error(result.error || "Failed to send reset link");
      }
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  if (emailSent) {
    return (
      <div className="container flex h-screen w-screen flex-col items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>Check your email (Terminal)</CardTitle>
            <CardDescription>
              We have sent a password reset link. **For development, please check your server terminal (where you run npm run dev) to see the link.**
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <Button asChild variant="outline" className="w-full">
              <Link href="/login">Back to Login</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container flex h-screen w-screen flex-col items-center justify-center">
      <Link
        href="/login"
        className="absolute left-4 top-4 md:left-8 md:top-8 flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Login
      </Link>

      <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[350px]">
        <div className="flex flex-col space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Forgot Password
          </h1>
          <p className="text-sm text-muted-foreground">
            Choose your role to reset your password
          </p>
        </div>

        <Tabs defaultValue="student" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="student">Student</TabsTrigger>
            <TabsTrigger value="teacher">Teacher</TabsTrigger>
          </TabsList>

          <TabsContent value="student">
            <Card>
              <CardHeader>
                <CardTitle>Find your account</CardTitle>
                <CardDescription>
                  Enter your matric number to receive a reset link
                </CardDescription>
              </CardHeader>
              <form onSubmit={studentForm.handleSubmit(onStudentSubmit)}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="matricNumber">Matric Number</Label>
                    <Input
                      id="matricNumber"
                      placeholder="2301110058"
                      disabled={loading}
                      {...studentForm.register("matricNumber")}
                    />
                    {studentForm.formState.errors.matricNumber && (
                      <p className="text-xs text-destructive">
                        {studentForm.formState.errors.matricNumber.message}
                      </p>
                    )}
                  </div>
                  <Button className="w-full" type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Reset Link
                  </Button>
                </CardContent>
              </form>
            </Card>
          </TabsContent>

          <TabsContent value="teacher">
            <Card>
              <CardHeader>
                <CardTitle>Reset with email</CardTitle>
                <CardDescription>
                  Enter your institutional email to receive a reset link
                </CardDescription>
              </CardHeader>
              <form onSubmit={teacherForm.handleSubmit(onTeacherSubmit)}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="email@example.com"
                      disabled={loading}
                      {...teacherForm.register("email")}
                    />
                    {teacherForm.formState.errors.email && (
                      <p className="text-xs text-destructive">
                        {teacherForm.formState.errors.email.message}
                      </p>
                    )}
                  </div>
                  <Button className="w-full" type="submit" disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Send Reset Link
                  </Button>
                </CardContent>
              </form>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

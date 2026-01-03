"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { 
  Building2, 
  Lock, 
  ArrowRight, 
  Loader2, 
  ChevronLeft,
  Mail,
  Eye,
  EyeOff
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { lecturerLoginSchema, LecturerLoginInput } from "@/lib/validations/auth";
import { authClient } from "@/lib/auth-client";

export default function LecturerLoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const form = useForm<LecturerLoginInput>({
    resolver: zodResolver(lecturerLoginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(data: LecturerLoginInput) {
    setIsLoading(true);
    try {
      await authClient.signIn.email({
        email: data.email,
        password: data.password,
        callbackURL: "/dashboard",
      }, {
        onError: (ctx) => {
          toast.error(ctx.error.message || "Invalid credentials");
        },
        onSuccess: () => {
          toast.success("Welcome back, Lecturer!");
          router.push("/dashboard");
          router.refresh();
        },
      });
    } catch {
      toast.error("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-md relative z-10">
        <Link 
          href="/" 
          className="inline-flex items-center text-sm font-bold text-muted-foreground hover:text-primary transition-colors mb-8 group"
        >
          <ChevronLeft className="mr-1 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>

        <Card className="glass-card border-none shadow-2xl rounded-[2.5rem] overflow-hidden border-t-4 border-t-primary/20">
          <CardHeader className="pt-10 pb-6 text-center">
            <div className="mx-auto w-16 h-16 bg-brand rounded-2xl flex items-center justify-center text-white shadow-lg shadow-primary/20 mb-6 animate-float">
              <Building2 className="h-8 w-8" />
            </div>
            <CardTitle className="text-3xl font-black tracking-tight">Lecturer Login</CardTitle>
            <CardDescription className="text-base font-medium text-muted-foreground">
              Enter your professional credentials to access your portal
            </CardDescription>
          </CardHeader>
          <CardContent className="px-8 pb-10">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-bold text-sm uppercase tracking-widest text-muted-foreground ml-1">Work Email</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Mail className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                          <Input 
                            placeholder="lecturer@university.edu" 
                            {...field} 
                            className="bg-card/50 border-white/5 h-12 pl-12 rounded-xl focus:ring-brand focus:border-brand font-medium"
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel className="font-bold text-sm uppercase tracking-widest text-muted-foreground ml-1">Password</FormLabel>
                        <Link 
                          href="/reset-password" 
                          className="text-xs font-bold text-primary hover:underline"
                        >
                          Forgot Password?
                        </Link>
                      </div>
                      <FormControl>
                        <div className="relative">
                          <Lock className="absolute left-4 top-3.5 h-5 w-5 text-muted-foreground" />
                          <Input 
                            type={showPassword ? "text" : "password"} 
                            placeholder="••••••••" 
                            {...field} 
                            className="bg-card/50 border-white/5 h-12 pl-12 pr-12 rounded-xl focus:ring-brand focus:border-brand font-medium"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                          >
                            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  disabled={isLoading}
                  className="w-full h-14 rounded-2xl text-lg font-bold shadow-xl shadow-primary/20 mt-4 group bg-primary hover:bg-primary/90"
                >
                  {isLoading ? (
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      Enter Lecturer Portal
                      <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform" />
                    </>
                  )}
                </Button>
              </form>
            </Form>

            <div className="mt-8 text-center space-y-4">
              <p className="text-sm font-medium text-muted-foreground">
                New to the system?{" "}
                <Link href="/signup" className="text-primary font-bold hover:underline">
                  Get Started
                </Link>
              </p>
              <Link 
                href="/login/student" 
                className="block text-xs font-black uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors"
              >
                Are you a Student? Sign In here
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

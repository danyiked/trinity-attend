"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { 
  testResendConfiguration, 
  sendVerificationEmailDirect, 
  sendPasswordResetEmailDirect 
} from "@/lib/actions/email";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Mail, CheckCircle, AlertCircle, Settings, Key, ShieldCheck } from "lucide-react";
import { Label } from "@/components/ui/label";

interface TestResult {
  success: boolean;
  message?: string;
  error?: string;
}

export default function EmailTestingPage() {
  const [testEmail, setTestEmail] = useState("");
  const [verifyEmail, setVerifyEmail] = useState("");
  const [resetEmail, setResetEmail] = useState("");
  
  const [testResult, setTestResult] = useState<TestResult | null>(null);
  const [verifyResult, setVerifyResult] = useState<TestResult | null>(null);
  const [resetResult, setResetResult] = useState<TestResult | null>(null);
  
  const [testLoading, setTestLoading] = useState(false);
  const [verifyLoading, setVerifyLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleTestConfig = async () => {
    if (!testEmail) {
      toast.error("Please enter an email");
      return;
    }
    setTestLoading(true);
    setTestResult(null);
    try {
      const res = await testResendConfiguration(testEmail);
      setTestResult(res);
      if (res.success) {
        toast.success("Test email sent!");
      } else {
        toast.error("Test failed");
      }
    } catch {
      setTestResult({ success: false, error: "Unexpected error" });
    } finally {
      setTestLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!verifyEmail) {
      toast.error("Please enter an email");
      return;
    }
    setVerifyLoading(true);
    setVerifyResult(null);
    try {
      const res = await sendVerificationEmailDirect(verifyEmail);
      setVerifyResult(res);
      if (res.success) {
        toast.success("Verification email sent!");
      } else {
        toast.error("Failed to send");
      }
    } catch {
      setVerifyResult({ success: false, error: "Unexpected error" });
    } finally {
      setVerifyLoading(false);
    }
  };

  const handleReset = async () => {
    if (!resetEmail) {
      toast.error("Please enter an email");
      return;
    }
    setResetLoading(true);
    setResetResult(null);
    try {
      const res = await sendPasswordResetEmailDirect(resetEmail);
      setResetResult(res);
      if (res.success) {
        toast.success("Reset email sent!");
      } else {
        toast.error("Failed to send");
      }
    } catch {
      setResetResult({ success: false, error: "Unexpected error" });
    } finally {
      setResetLoading(false);
    }
  };

  const ResultDisplay = ({ result }: { result: TestResult | null }) => {
    if (!result) return null;
    
    return (
      <div className={`p-4 rounded-lg flex items-start gap-3 ${
        result.success ? "bg-green-500/10 text-green-600 dark:text-green-400" : "bg-red-500/10 text-red-600 dark:text-red-400"
      }`}>
        {result.success ? <CheckCircle className="h-5 w-5 mt-0.5 shrink-0" /> : <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />}
        <div className="flex-1">
          <p className="font-bold">{result.success ? "Success" : "Error"}</p>
          <p className="text-sm opacity-90 wrap-break-word">{result.success ? result.message : result.error}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-2xl space-y-4">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold mb-2">Email Testing Dashboard</h1>
          <p className="text-muted-foreground">Test your Resend email configuration and functionality</p>
        </div>

        <Tabs defaultValue="config" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="config">
              <Settings className="h-4 w-4 mr-2" />
              Config Test
            </TabsTrigger>
            <TabsTrigger value="verify">
              <ShieldCheck className="h-4 w-4 mr-2" />
              Verification
            </TabsTrigger>
            <TabsTrigger value="reset">
              <Key className="h-4 w-4 mr-2" />
              Password Reset
            </TabsTrigger>
          </TabsList>

          <TabsContent value="config">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Test Resend Configuration
                </CardTitle>
                <CardDescription>
                  Send a test email to verify your Resend API key and FROM_EMAIL are configured correctly.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="test-email">Your Email Address</Label>
                  <div className="flex space-x-2">
                    <Input 
                      id="test-email"
                      type="email"
                      placeholder="your-email@example.com" 
                      value={testEmail} 
                      onChange={(e) => setTestEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleTestConfig()}
                    />
                    <Button onClick={handleTestConfig} disabled={testLoading}>
                      {testLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <ResultDisplay result={testResult} />
                
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p className="font-semibold mb-1">📝 What this tests:</p>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                    <li>RESEND_API_KEY is set and valid</li>
                    <li>FROM_EMAIL is configured</li>
                    <li>Resend API can send emails</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="verify">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" />
                  Send Verification Email
                </CardTitle>
                <CardDescription>
                  Send a verification email to an existing user who hasn't verified their email yet.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verify-email">User Email Address</Label>
                  <div className="flex space-x-2">
                    <Input 
                      id="verify-email"
                      type="email"
                      placeholder="user@example.com" 
                      value={verifyEmail} 
                      onChange={(e) => setVerifyEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleVerify()}
                    />
                    <Button onClick={handleVerify} disabled={verifyLoading}>
                      {verifyLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <ResultDisplay result={verifyResult} />
                
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p className="font-semibold mb-1">ℹ️ Note:</p>
                  <p className="text-muted-foreground">
                    This will only work for users who exist in the database and haven't verified their email.
                    Check your terminal for the verification link if email sending is not configured.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reset">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="h-5 w-5" />
                  Send Password Reset
                </CardTitle>
                <CardDescription>
                  Send a password reset email to test the forgot password flow.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reset-email">User Email Address</Label>
                  <div className="flex space-x-2">
                    <Input 
                      id="reset-email"
                      type="email"
                      placeholder="user@example.com" 
                      value={resetEmail} 
                      onChange={(e) => setResetEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleReset()}
                    />
                    <Button onClick={handleReset} disabled={resetLoading}>
                      {resetLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <ResultDisplay result={resetResult} />
                
                <div className="p-3 bg-muted rounded-lg text-sm">
                  <p className="font-semibold mb-1">🔒 Security:</p>
                  <p className="text-muted-foreground">
                    The API won't reveal whether a user exists. Check your terminal for the reset link if email sending is not configured.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Card className="border-amber-500/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-amber-500 mb-1">Development Mode</p>
                <p className="text-muted-foreground">
                  If RESEND_API_KEY is not configured, emails will be logged to your terminal instead. 
                  Check the console where you run <code className="bg-muted px-1 py-0.5 rounded">npm run dev</code> for email links.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

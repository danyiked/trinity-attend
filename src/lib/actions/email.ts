"use server";

import { auth } from "@/lib/auth";
import { Resend } from "resend";
import prisma from "@/lib/db";

const resend = new Resend(process.env.RESEND_API_KEY);

interface EmailResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Send a verification email directly using Resend
 * This bypasses Better Auth to debug email issues
 */
export async function sendVerificationEmailDirect(email: string): Promise<EmailResponse> {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, emailVerified: true, name: true }
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    if (user.emailVerified) {
      return { success: false, error: "Email already verified" };
    }

    // Generate a verification token (simple approach for testing)
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
    const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify-email?token=${token}`;

    console.log("==============================================");
    console.log(`📧 DIRECT VERIFICATION EMAIL`);
    console.log(`TO: ${email}`);
    console.log(`USER: ${user.name || 'N/A'}`);
    console.log(`URL: ${verificationUrl}`);
    console.log("==============================================");

    // Check if we have a valid API key
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'your-resend-api-key') {
      console.log("⚠️ RESEND_API_KEY is not set or is a placeholder");
      return { 
        success: true, 
        message: "Email logged to console (no API key configured)" 
      };
    }

    // Actually send the email
    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: email,
      subject: 'Verify your email - Trinity Attend',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>Verify your email</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #4F46E5;">Verify Your Email</h1>
              <p>Hello ${user.name || 'there'},</p>
              <p>Thank you for signing up! Please verify your email address by clicking the button below:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${verificationUrl}" 
                   style="background-color: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                  Verify Email
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">
                Or copy and paste this link into your browser:<br>
                <a href="${verificationUrl}">${verificationUrl}</a>
              </p>
              <p style="color: #666; font-size: 12px; margin-top: 30px;">
                If you didn't create an account, you can safely ignore this email.
              </p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error("❌ Resend API Error:", error);
      return { 
        success: false, 
        error: `Resend error: ${error.message || 'Unknown error'}` 
      };
    }

    console.log("✅ Email sent successfully via Resend. ID:", data?.id);
    return { 
      success: true, 
      message: "Verification email sent successfully" 
    };

  } catch (error) {
    console.error("❌ Error sending verification email:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}

/**
 * Send a password reset email directly using Resend
 */
export async function sendPasswordResetEmailDirect(email: string): Promise<EmailResponse> {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true }
    });

    if (!user) {
      // Don't reveal if user exists or not for security
      return { 
        success: true, 
        message: "If an account exists, a reset link has been sent" 
      };
    }

    // Generate a reset token (simple approach for testing)
    const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${token}`;

    console.log("==============================================");
    console.log(`📧 PASSWORD RESET EMAIL`);
    console.log(`TO: ${email}`);
    console.log(`USER: ${user.name || 'N/A'}`);
    console.log(`URL: ${resetUrl}`);
    console.log("==============================================");

    // Check if we have a valid API key
    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'your-resend-api-key') {
      console.log("⚠️ RESEND_API_KEY is not set or is a placeholder");
      return { 
        success: true, 
        message: "Reset link logged to console (no API key configured)" 
      };
    }

    // Actually send the email
    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: email,
      subject: 'Reset your password - Trinity Attend',
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>Reset your password</title>
          </head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
              <h1 style="color: #4F46E5;">Reset Your Password</h1>
              <p>Hello ${user.name || 'there'},</p>
              <p>We received a request to reset your password. Click the button below to create a new password:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${resetUrl}" 
                   style="background-color: #4F46E5; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                  Reset Password
                </a>
              </div>
              <p style="color: #666; font-size: 14px;">
                Or copy and paste this link into your browser:<br>
                <a href="${resetUrl}">${resetUrl}</a>
              </p>
              <p style="color: #666; font-size: 12px; margin-top: 30px;">
                This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.
              </p>
            </div>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error("❌ Resend API Error:", error);
      return { 
        success: false, 
        error: `Resend error: ${error.message || 'Unknown error'}` 
      };
    }

    console.log("✅ Password reset email sent successfully via Resend. ID:", data?.id);
    return { 
      success: true, 
      message: "If an account exists, a reset link has been sent" 
    };

  } catch (error) {
    console.error("❌ Error sending password reset email:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}

/**
 * Test the Resend API configuration
 */
export async function testResendConfiguration(testEmail: string): Promise<EmailResponse> {
  try {
    console.log("==============================================");
    console.log(`🧪 TESTING RESEND CONFIGURATION`);
    console.log(`Test Email: ${testEmail}`);
    console.log(`API Key Present: ${!!process.env.RESEND_API_KEY}`);
    console.log(`API Key Value: ${process.env.RESEND_API_KEY?.substring(0, 10)}...`);
    console.log(`From Email: ${process.env.FROM_EMAIL || 'onboarding@resend.dev'}`);
    console.log("==============================================");

    if (!process.env.RESEND_API_KEY || process.env.RESEND_API_KEY === 'your-resend-api-key') {
      return { 
        success: false, 
        error: "RESEND_API_KEY is not configured. Please set a valid API key in your .env file" 
      };
    }

    const { data, error } = await resend.emails.send({
      from: process.env.FROM_EMAIL || 'onboarding@resend.dev',
      to: testEmail,
      subject: 'Test Email - Trinity Attend',
      html: `
        <!DOCTYPE html>
        <html>
          <body style="font-family: Arial, sans-serif; padding: 20px;">
            <h1 style="color: #4F46E5;">✅ Email Configuration Test</h1>
            <p>Congratulations! Your Resend email configuration is working correctly.</p>
            <p style="color: #666; font-size: 14px;">
              Sent at: ${new Date().toLocaleString()}
            </p>
          </body>
        </html>
      `,
    });

    if (error) {
      console.error("❌ Resend API Error:", error);
      return { 
        success: false, 
        error: `Resend API Error: ${error.message || JSON.stringify(error)}` 
      };
    }

    console.log("✅ Test email sent successfully. Email ID:", data?.id);
    return { 
      success: true, 
      message: `Test email sent successfully! Check ${testEmail}. Email ID: ${data?.id}` 
    };

  } catch (error) {
    console.error("❌ Error testing Resend configuration:", error);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : "Unknown error" 
    };
  }
}

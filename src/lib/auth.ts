import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "./db";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "placeholder",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "placeholder",
    },
    apple: {
      clientId: process.env.APPLE_CLIENT_ID || "placeholder",
      clientSecret: process.env.APPLE_CLIENT_SECRET || "placeholder",
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
  },
  email: {
    sendEmail: async ({ to, subject, text }: { to: string; subject: string; text: string }) => {
      // 1. Log to console for development visibility
      console.log("=========================================");
      console.log(`📧 SYSTEM EMAIL TRIGGERED`);
      console.log(`TO: ${to}`);
      console.log(`SUBJECT: ${subject}`);
      console.log(`-----------------------------------------`);
      console.log(text);
      console.log("=========================================");

      // 2. Actually send via Resend if a real key exists
      if (process.env.RESEND_API_KEY && process.env.RESEND_API_KEY !== "your-resend-api-key") {
        try {
          await resend.emails.send({
            from: process.env.FROM_EMAIL || "noreply@trinityattend.com",
            to,
            subject,
            text,
            // react: <EmailTemplate text={text} />, 
          });
        } catch (error) {
          console.error("❌ Failed to send email via Resend:", error);
        }
      } else {
        console.log("ℹ️ Skipping Resend: RESEND_API_KEY is placeholder or missing.");
      }
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        defaultValue: "STUDENT",
      },
      matricNumber: {
        type: "string",
        required: false,
      },
      gender: {
        type: "string",
        required: false,
      },
      lecturerTitle: {
        type: "string",
        required: false,
      },
      position: {
        type: "string",
        required: false,
      },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 1 day
  },
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;

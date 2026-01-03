"use server";

import prisma from "@/lib/db";
import { 
  StudentSignupInput, 
  LecturerSignupInput, 
  studentSignupSchema, 
  lecturerSignupSchema 
} from "@/lib/validations/auth";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";



export async function getEmailByMatricNumber(matricNumber: string) {
  const user = await prisma.user.findUnique({
    where: { matricNumber },
    select: { email: true },
  });
  return user?.email || null;
}

export async function loginStudent(matricNumber: string, password: string) {
  try {
    const email = await getEmailByMatricNumber(matricNumber);

    if (!email) {
      return { success: false, error: "Invalid matric number or password" };
    }

    // Attempt to sign in using the resolved email
    // validation of matric number format is assumed to be done by caller or schema
    try {
        const result = await auth.api.signInEmail({
            body: {
                email,
                password,
            }
        });
        return { success: true, user: result.user };
    } catch (error) {
         // Better Auth throws or returns null? Depending on version. 
         // Usually api.signInEmail throws on failure in some versions or returns null/error object.
         // Let's assume it throws for invalid credentials based on common patterns or returns null.
         console.error("Login failed:", error);
         return { success: false, error: "Invalid matric number or password" };
    }

  } catch (error) {
    console.error("Student login error:", error);
    return { success: false, error: "An unexpected error occurred during login" };
  }
}

export async function sendTestEmail(to: string) {
    try {
        await auth.api.sendVerificationEmail({
            body: {
                email: to,
                callbackURL: "/verify-email"
            }
        });
        return { success: true, message: "Test email triggered" };
    } catch(e) {
        return { success: false, error: e instanceof Error ? e.message : "Unknown error" };
    }
}


export async function registerStudent(data: StudentSignupInput) {
  try {
    const validated = studentSignupSchema.parse(data);
    
    // Use Better Auth to create the user
    const newUser = await auth.api.signUpEmail({
      body: {
        email: validated.email,
        password: validated.password,
        name: validated.name,
        role: "STUDENT",
        matricNumber: validated.matricNumber,
        gender: validated.gender || "OTHER",
      }
    });

    if (!newUser) {
      return { success: false, error: "Failed to create user account" };
    }

    // Create the student profile linked to the new user
    await prisma.studentProfile.create({
      data: {
        userId: newUser.user.id,
        facultyId: validated.facultyId,
        departmentId: validated.departmentId,
        programmeYears: validated.programmeYears,
        programmeStartYear: validated.programmeStartYear,
        programmeEndYear: validated.programmeEndYear,
        currentLevel: validated.currentLevel,
        currentSemester: validated.currentSemester,
      }
    });

    // Explicitly trigger verification email
    await auth.api.sendVerificationEmail({
      body: {
        email: validated.email,
        callbackURL: "/verify-email",
      }
    });

    return { success: true, user: newUser.user };
  } catch (error) {
    console.error("Registration error:", error);
    if (error instanceof Error) {
      // Check for Prisma unique constraint violation (P2002)
      if ((error as { code?: string }).code === 'P2002' || error.message?.includes('unique')) {
        return { success: false, error: "Email or Matric Number already exists" };
      }
      return { success: false, error: error.message || "Failed to register" };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}

export async function registerLecturer(data: LecturerSignupInput) {
  try {
    const validated = lecturerSignupSchema.parse(data);
    
    // Use Better Auth to create the user
    const newUser = await auth.api.signUpEmail({
      body: {
        email: validated.email,
        password: validated.password,
        name: validated.name,
        role: "LECTURER",
        gender: validated.gender || "OTHER",
        lecturerTitle: validated.lecturerTitle || "",
        position: validated.position,
      }
    });

    if (!newUser) {
      return { success: false, error: "Failed to create lecturer account" };
    }

    // Create the lecturer profile linked to the new user
    await prisma.lecturerProfile.create({
      data: {
        userId: newUser.user.id,
        facultyId: validated.facultyId,
        departmentId: validated.departmentId,
      }
    });

    // Explicitly trigger verification email
    await auth.api.sendVerificationEmail({
      body: {
        email: validated.email,
        callbackURL: "/verify-email",
      }
    });

    return { success: true, user: newUser.user };
  } catch (error) {
    console.error("Registration error:", error);
    if (error instanceof Error) {
      // Check for Prisma unique constraint violation (P2002)
      if ((error as { code?: string }).code === 'P2002' || error.message?.includes('unique')) {
        return { success: false, error: "Email already exists" };
      }
      return { success: false, error: error.message || "Failed to register" };
    }
    return { success: false, error: "An unexpected error occurred" };
  }
}

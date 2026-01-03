"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export async function getStudentDashboardData() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "STUDENT") {
    redirect("/login/student");
  }

  const userId = session.user.id;

  const studentProfile = await prisma.studentProfile.findUnique({
    where: { userId },
    include: {
      faculty: true,
      department: true,
      courseEnrollments: {
          include: {
              course: true
          }
      },
      attendanceRecords: {
        include: {
          session: {
            include: {
              course: true
            }
          }
        },
        orderBy: {
            markedAt: 'desc'
        }
      }
    } as any,
  });

  if (!studentProfile) {
    throw new Error("Student profile not found");
  }

  // Correct Academic Math
  // 1. Academic Session: StartYear + (Level/100) - 1 / (Level/100)
  // e.g. Start 2022, 100L -> 2022/2023. 400L -> 2025/2026.
  const levelIndex = (studentProfile.currentLevel / 100) - 1;
  const sessionStart = studentProfile.programmeStartYear + levelIndex;
  const sessionEnd = sessionStart + 1;
  const academicSession = `${sessionStart}/${sessionEnd}`;

  // 2. Semesters Remaining
  // Total = programmeYears * 2
  // Completed = (levelIndex * 2) + (studentProfile.currentSemester === "SECOND" ? 1 : 0)
  // Remaining = Total - Completed - 1 (current)
  const totalSemesters = studentProfile.programmeYears * 2;
  const completedSemesters = (levelIndex * 2) + (studentProfile.currentSemester === "SECOND" ? 1 : 0);
  const semestersRemaining = Math.max(0, totalSemesters - completedSemesters - 1); // Semesters LEFT after this one

  // Get courses the student is enrolled in
  const enrolledCourses = (studentProfile as any).courseEnrollments?.map((e: any) => e.course) || [];

  // Calculate Stats
  let totalAttended = 0;
  let totalSessionsForRate = 0;

  const courseStats = await Promise.all(enrolledCourses.map(async (course: any) => {
    const records = (studentProfile as any).attendanceRecords?.filter((r: any) => r.session.courseId === course.id) || [];
    
    const sessionCount = await (prisma as any).attendanceSession.count({
        where: {
            courseId: course.id,
            OR: [
              { isCompleted: true },
              { isActive: true }
            ]
        }
    });

    const attendedCount = records.filter((r: any) => r.status === "PRESENT").length;
    
    totalAttended += attendedCount;
    totalSessionsForRate += sessionCount;

    return {
        id: course.id,
        code: course.code,
        title: course.title,
        attendedSessions: attendedCount,
        totalSessions: sessionCount,
        percentage: sessionCount === 0 ? 0 : Math.round((attendedCount / sessionCount) * 100)
    };
  }));

  const overallAttendance = totalSessionsForRate === 0 ? 0 : Math.round((totalAttended / totalSessionsForRate) * 100);

  return {
    profile: {
      user: {
        name: session.user.name,
        matricNumber: session.user.matricNumber || null,
      },
      department: {
        name: (studentProfile as any).department?.name || "Unknown",
      },
      faculty: {
        name: (studentProfile as any).faculty?.name || "Unknown",
      },
      currentLevel: studentProfile.currentLevel,
      currentSemester: studentProfile.currentSemester,
      status: studentProfile.status,
      academicSession,
      semestersRemaining,
    },
    courseStats,
    overallAttendance,
    attendanceHistory: (studentProfile as any).attendanceRecords?.map((r: any) => ({
        id: r.id,
        courseCode: r.session.course.code,
        courseTitle: r.session.course.title,
        week: r.session.week,
        status: r.status,
        date: r.markedAt,
        method: r.method
    })) || []
  };
}


export async function registerForCourse(courseId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "STUDENT") {
    throw new Error("Unauthorized");
  }

  const userId = session.user.id;
  const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId }
  });

  if (!studentProfile) throw new Error("Student profile not found");

  // Check if already enrolled
  const existing = await (prisma as any).courseEnrollment.findUnique({
      where: {
          courseId_studentId: {
              courseId,
              studentId: studentProfile.id,
          }
      }
  });

  if (existing) {
      return { success: true, message: "Already enrolled" };
  }

  await (prisma as any).courseEnrollment.create({
      data: {
          studentId: studentProfile.id,
          courseId
      }
  });

  revalidatePath("/dashboard/student");
  return { success: true };
}

export async function getAvailableCourses() {
  const session = await auth.api.getSession({
      headers: await headers(),
  });

  if (!session || session.user.role !== "STUDENT") {
      throw new Error("Unauthorized");
  }

  const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id }
  });

  if (!studentProfile) throw new Error("Student profile not found");

  // Logic: Show courses from their current level down to 100
  return await prisma.course.findMany({
      where: {
          level: { lte: studentProfile.currentLevel },
          departmentId: studentProfile.departmentId,
      },
      orderBy: [
          { level: 'desc' },
          { code: 'asc' }
      ]
  });
}

"use server";

import prisma from "@/lib/db";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function markAttendance(qrToken: string) {
  const session = await auth.api.getSession({
    headers: await headers()
  });

  if (!session || session.user.role !== "STUDENT") {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const userId = session.user.id;
    const student = await prisma.studentProfile.findUnique({
      where: { userId },
    });

    if (!student) {
      return { success: false, error: "Student profile not found" };
    }

    // Find the attendance session associated with this token
    const attendanceSession = await prisma.attendanceSession.findUnique({
      where: { qrCode: qrToken },
      include: {
        course: true,
      }
    });

    if (!attendanceSession) {
      return { success: false, error: "Invalid or expired attendance code" };
    }

    if (!attendanceSession.isActive) {
      return { success: false, error: "This attendance session is no longer active" };
    }

    // Check if the student has already marked attendance for this session
    const existingRecord = await prisma.attendanceRecord.findUnique({
      where: {
        sessionId_studentId: {
          sessionId: attendanceSession.id,
          studentId: student.id,
        }
      }
    });

    if (existingRecord) {
      return { success: false, error: "Attendance already marked for this session" };
    }

    // Create the attendance record
    await prisma.attendanceRecord.create({
      data: {
        sessionId: attendanceSession.id,
        studentId: student.id,
        status: "PRESENT",
        method: "QR_SCAN",
      }
    });

    return { 
      success: true, 
      course: attendanceSession.course.title,
      code: attendanceSession.course.code,
      week: attendanceSession.week 
    };

  } catch (error: any) {
    console.error("Attendance marking error:", error);
    return { success: false, error: "Failed to mark attendance. Please try again." };
  }
}

"use server";

import { auth } from "@/lib/auth";
import prisma from "@/lib/db";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function getLecturerDashboardData() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "LECTURER") {
    redirect("/login/lecturer");
  }

  const userId = session.user.id;

  const lecturerProfile = await prisma.lecturerProfile.findUnique({
    where: { userId },
    include: {
      faculty: true,
      department: true,
      courses: {
        include: {
          attendanceSessions: true,
          _count: {
            select: { attendanceSessions: true },
          },
        },
      },
    },
  });

  if (!lecturerProfile) {
    throw new Error("Lecturer profile not found");
  }

  // Calculate stats
  // 1. Most/Least attended course (based on average attendance % per session)
  // This is complex to do purely in DB query efficiently without aggregation, 
  // so we'll do some processing here or use a raw query if needed.
  // For now, let's fetch basic stats.

  return {
    lecturer: {
      ...lecturerProfile,
      name: session.user.name,
      image: session.user.image,
      email: session.user.email,
      title: session.user.lecturerTitle,
      position: session.user.position,
      role: session.user.role,
    },
    courses: lecturerProfile.courses,
  };
}

export async function createCourse(data: {
  code: string;
  title: string;
  level: number;
  semester: "FIRST" | "SECOND";
  totalWeeks: number;
  scheduledDays: string[];
}) {
  console.log("Creating/Updating course with data:", data);

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "LECTURER") {
    console.error("Unauthorized course creation attempt", session?.user);
    throw new Error("Unauthorized: You must be logged in as a lecturer.");
  }

  const lp = await prisma.lecturerProfile.findUnique({
    where: { userId: session.user.id },
  });

  if (!lp) {
    console.error("Lecturer profile not found for user ID:", session.user.id);
    throw new Error("Lecturer profile not found. Please contact support.");
  }

  // Consistent title check
  const existingByCode = await prisma.course.findFirst({
    where: { departmentId: lp.departmentId, code: data.code }
  });
  const courseTitle = existingByCode ? existingByCode.title : data.title;

  try {
    const course = await (prisma.course as any).upsert({
      where: {
        departmentId_code_level_semester: {
          departmentId: lp.departmentId,
          code: data.code,
          level: Number(data.level),
          semester: data.semester as any,
        }
      },
      update: {
        totalWeeks: Number(data.totalWeeks),
        scheduledDays: (data.scheduledDays as any) || [],
        title: courseTitle, // Ensure title stays consistent
      } as any,
      create: {
        code: data.code,
        title: courseTitle,
        level: Number(data.level),
        semester: data.semester as any,
        totalWeeks: Number(data.totalWeeks),
        scheduledDays: (data.scheduledDays as any) || [],
        departmentId: lp.departmentId,
        lecturers: {
          connect: { id: lp.id }
        }
      } as any
    });

    // Explicitly connect to this lecturer if they weren't matched in 'create' (case of upsert hitting 'update')
    await prisma.lecturerProfile.update({
        where: { id: lp.id },
        data: {
            courses: {
                connect: { id: course.id }
            }
        }
    });

    console.log("Course process successful:", course.id);
    revalidatePath("/dashboard/lecturer");
    return course;
  } catch (err: any) {
    console.error("Database error during course creation:", err);
    throw new Error(`System Error: ${err.message || "Failed to save course"}`);
  }
}

export async function deleteCourse(courseId: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "LECTURER") {
    throw new Error("Unauthorized");
  }

  const lecturerProfile = await prisma.lecturerProfile.findUnique({
    where: { userId: session.user.id },
    include: { courses: true }
  });

  if (!lecturerProfile) {
    throw new Error("Profile not found");
  }

  // Verify the lecturer is assigned to this course
  const isAssigned = lecturerProfile.courses.some((c: { id: string }) => c.id === courseId);

  if (!isAssigned) {
    throw new Error("Unauthorized to delete this course");
  }

  await prisma.course.delete({
    where: { id: courseId },
  });

  revalidatePath("/dashboard/lecturer");
}

export async function updateCourse(courseId: string, data: { 
    code: string; 
    title: string; 
    level: number; 
    semester: "FIRST" | "SECOND"; 
    totalWeeks: number;
    scheduledDays: string[];
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "LECTURER") {
    throw new Error("Unauthorized");
  }

  const lecturerProfile = await prisma.lecturerProfile.findUnique({
    where: { userId: session.user.id },
    include: { courses: true }
  });

  if (!lecturerProfile) {
    throw new Error("Profile not found");
  }

  // Verify the lecturer is assigned to this course
  const isAssigned = lecturerProfile.courses.some((c: { id: string }) => c.id === courseId);

  if (!isAssigned) {
    throw new Error("Unauthorized to edit this course");
  }

  await prisma.course.update({
    where: { id: courseId },
    data: {
      code: data.code,
      title: data.title,
      level: data.level,
      semester: data.semester,
      totalWeeks: data.totalWeeks,
      // @ts-ignore
      scheduledDays: data.scheduledDays || [],
    }
  });

  revalidatePath("/dashboard/lecturer");
}


export async function createAttendanceSession(courseId: string, week: number, startTime: Date, endTime: Date) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    // Verify lecturer owns the course
    const lecturer = await prisma.lecturerProfile.findUnique({
        where: { userId: session.user.id },
        include: { courses: true }
    });

    if (!lecturer || !lecturer.courses.some((c: { id: string }) => c.id === courseId)) {
        throw new Error("Unauthorized or Course not found");
    }

    // Check if session exists
    const existing = await prisma.attendanceSession.findUnique({
        where: {
            courseId_week: {
                courseId,
                week
            }
        }
    });

    if (existing) {
        throw new Error("Session for this week already exists");
    }

    // Generate QR ID
    const qrCode = `${courseId}-W${week}-${crypto.randomUUID().slice(0,8)}`;

    const newSession = await prisma.attendanceSession.create({
        data: {
            courseId,
            week,
            startTime,
            endTime,
            qrCode, 
        }
    });
    
    revalidatePath(`/dashboard/lecturer`);
    return newSession;
}

export async function markAttendance(sessionId: string, studentId: string, status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED", method: "MANUAL" | "QR_SCAN" = "MANUAL") {
    // 1. Verify Session
     const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }
    
    // Check if record exists
    const existingRecord = await prisma.attendanceRecord.findUnique({
        where: {
            sessionId_studentId: {
                sessionId,
                studentId
            }
        }
    });

    if (existingRecord) {
        return await prisma.attendanceRecord.update({
            where: { id: existingRecord.id },
            data: { status, method, markedAt: new Date() }
        });
    }

    return await prisma.attendanceRecord.create({
        data: {
            sessionId,
            studentId,
            status,
            method
        }
    });
}

export async function getSessionDetails(sessionId: string) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    const attendanceSession = await prisma.attendanceSession.findUnique({
        where: { id: sessionId },
        include: {
            course: true,
            records: {
                include: {
                    student: {
                        include: {
                            user: {
                                select: { name: true, matricNumber: true, image: true }
                            }
                        }
                    }
                }
            }
        }
    });

    if (!attendanceSession) {
        throw new Error("Session not found");
    }

    // Fetch enrolled students for this course
    const enrollments = await (prisma as any).courseEnrollment.findMany({
        where: {
            courseId: attendanceSession.courseId,
        },
        include: {
            student: {
                include: {
                    user: {
                        select: { name: true, matricNumber: true, image: true }
                    }
                }
            }
        }
    });

    const enrolledStudents = enrollments.map((e: any) => e.student);

    return {
        session: attendanceSession,
        students: enrolledStudents,
        records: attendanceSession.records
    };
}

/**
 * Get the full attendance matrix for a course (Name | Matric | W1 | W2 | ...)
 */
export async function getCourseAttendanceMatrix(courseId: string) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    const course = await prisma.course.findUnique({
        where: { id: courseId },
        include: {
            enrollments: {
                include: { student: { include: { user: true } } }
            },
            attendanceSessions: {
                include: { records: true },
                orderBy: { week: 'asc' }
            }
        } as any
    });

    if (!course) throw new Error("Course not found");

    const sessionsHeld = (course as any).attendanceSessions.filter((s: any) => s.isCompleted || s.isActive).length;

    const matrix = (course as any).enrollments.map((enrollment: any) => {
        const student = enrollment.student;
        const recordMap: Record<number, string> = {};
        let attendedCount = 0;

        (course as any).attendanceSessions.forEach((sess: any) => {
            const record = sess.records.find((r: any) => r.studentId === student.id);
            const status = record?.status || "";
            recordMap[sess.week] = status;
            if (status === "PRESENT") attendedCount++;
        });

        return {
            studentId: student.id,
            name: student.user.name,
            matricNumber: student.user.matricNumber,
            records: recordMap,
            attendanceRate: sessionsHeld === 0 ? 0 : Math.round((attendedCount / sessionsHeld) * 100)
        };
    });

    return {
        courseCode: course.code,
        courseTitle: course.title,
        totalWeeks: course.totalWeeks,
        sessions: (course as any).attendanceSessions.map((s: any) => ({ id: s.id, week: s.week, isActive: s.isActive })),
        matrix
    };
}

/**
 * Enroll students in a course
 */
export async function enrollStudents(courseId: string, studentIds: string[]) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    // Verify lecturer owns the course
    const lecturer = await prisma.lecturerProfile.findUnique({
        where: { userId: session.user.id },
        include: { courses: true }
    });

    if (!lecturer || !lecturer.courses.some((c: { id: string }) => c.id === courseId)) {
        throw new Error("Unauthorized or Course not found");
    }

    // Create enrollment records
    const enrollments = await Promise.all(
        studentIds.map(studentId =>
            (prisma as any).courseEnrollment.upsert({
                where: {
                    courseId_studentId: {
                        courseId,
                        studentId
                    }
                },
                create: {
                    courseId,
                    studentId
                },
                update: {}
            })
        )
    );

    revalidatePath("/dashboard/lecturer");
    return enrollments;
}

/**
 * Get enrolled students for a course
 */
export async function getEnrolledStudents(courseId: string) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    const enrollments = await (prisma as any).courseEnrollment.findMany({
        where: { courseId },
        include: {
            student: {
                include: {
                    user: {
                        select: {
                            name: true,
                            matricNumber: true,
                            image: true
                        }
                    }
                }
            }
        }
    });

    return (enrollments as any[]).map(e => e.student);
}

/**
 * Complete a session week and auto-create next week if applicable
 */
export async function completeSessionWeek(sessionId: string) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    // Get the current session
    const attendanceSession = await prisma.attendanceSession.findUnique({
        where: { id: sessionId },
        include: { course: true }
    });

    if (!attendanceSession) {
        throw new Error("Session not found");
    }

    // Mark current session as completed
    await prisma.attendanceSession.update({
        where: { id: sessionId },
        data: {
            isCompleted: true,
            completedAt: new Date(),
            isActive: false
        } as any
    });

    // Check if we need to create next week
    const nextWeek = (attendanceSession as any).week + 1;
    if (nextWeek <= (attendanceSession as any).course?.totalWeeks) {
        // Generate new QR code for next week
        const qrCode = `${(attendanceSession as any).courseId}-W${nextWeek}-${crypto.randomUUID().slice(0, 8)}`;

        // Auto-create next week session
        const nextSession = await (prisma as any).attendanceSession.create({
            data: {
                courseId: (attendanceSession as any).courseId,
                week: nextWeek,
                startTime: new Date((attendanceSession as any).startTime.getTime() + 7 * 24 * 60 * 60 * 1000),
                endTime: new Date((attendanceSession as any).endTime.getTime() + 7 * 24 * 60 * 60 * 1000),
                qrCode,
                isActive: true
            }
        });

        revalidatePath("/dashboard/lecturer");
        return { completed: true, hasNext: true, nextSession };
    }

    revalidatePath("/dashboard/lecturer");
    return { completed: true, hasNext: false };
}


/**
 * Get or create current active session for a course
 */
export async function getCurrentActiveSession(courseId: string) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    // Find active session
    const activeSession = await prisma.attendanceSession.findFirst({
        where: {
            courseId,
            isActive: true
        },
        include: {
            course: true,
            records: {
                include: {
                    student: {
                        include: {
                            user: {
                                select: {
                                    name: true,
                                    matricNumber: true,
                                    image: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    if (activeSession) {
        return activeSession;
    }

    // If no active session, find the highest week number
    const lastSession = await prisma.attendanceSession.findFirst({
        where: { courseId },
        orderBy: { week: 'desc' }
    });

    const nextWeek = lastSession ? lastSession.week + 1 : 1;

    // Get course to check total weeks
    const course = await prisma.course.findUnique({
        where: { id: courseId }
    });

    if (!course) {
        throw new Error("Course not found");
    }

    if (nextWeek > course.totalWeeks) {
        throw new Error("Course has completed all weeks");
    }

    // Create new session for next week
    const qrCode = `${courseId}-W${nextWeek}-${crypto.randomUUID().slice(0, 8)}`;

    const newSession = await prisma.attendanceSession.create({
        data: {
            courseId,
            week: nextWeek,
            startTime: new Date(), // Default to now, lecturer can adjust
            endTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 hours from now
            qrCode,
            isActive: true
        },
        include: {
            course: true,
            records: {
                include: {
                    student: {
                        include: {
                            user: {
                                select: {
                                    name: true,
                                    matricNumber: true,
                                    image: true
                                }
                            }
                        }
                    }
                }
            }
        }
    });

    revalidatePath("/dashboard/lecturer");
    return newSession;
}

/**
 * Unenroll student from course
 */
export async function unenrollStudent(courseId: string, studentId: string) {
    const session = await auth.api.getSession({
        headers: await headers(),
    });

    if (!session || session.user.role !== "LECTURER") {
        throw new Error("Unauthorized");
    }

    // Verify lecturer owns the course
    const lecturer = await prisma.lecturerProfile.findUnique({
        where: { userId: session.user.id },
        include: { courses: true }
    });

    if (!lecturer || !lecturer.courses.some((c: { id: string }) => c.id === courseId)) {
        throw new Error("Unauthorized or Course not found");
    }

    await (prisma as any).courseEnrollment.delete({
        where: {
            courseId_studentId: {
                courseId,
                studentId
            }
        }
    });

    revalidatePath("/dashboard/lecturer");
}

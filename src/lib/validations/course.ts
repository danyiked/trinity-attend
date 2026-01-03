import { z } from "zod";

// ===========================
// COURSE SCHEMAS
// ===========================

export const courseSchema = z.object({
  code: z
    .string()
    .min(1, "Course code is required")
    .max(20, "Course code too long")
    .regex(/^[A-Z]{3}\s?\d{3}$/, "Invalid course code format (e.g., CSC 111)"),
  title: z
    .string()
    .min(3, "Course title must be at least 3 characters")
    .max(200, "Course title too long"),
  level: z.enum(["100", "200", "300", "400", "500"]).transform(Number),
  semester: z.enum(["FIRST", "SECOND"]),
  departmentId: z.string().min(1, "Department is required"),
});

export type CourseInput = z.infer<typeof courseSchema>;

// ===========================
// COURSE OFFERING SCHEMAS
// ===========================

export const createCourseOfferingSchema = z.object({
  courseId: z.string().min(1, "Course is required"),
  academicSession: z
    .string()
    .regex(/^\d{4}\/\d{4}$/, "Invalid session format (e.g., 2025/2026)"),
  totalWeeks: z
    .number()
    .min(1, "Must have at least 1 week")
    .max(20, "Cannot exceed 20 weeks"),
});

export type CreateCourseOfferingInput = z.infer<
  typeof createCourseOfferingSchema
>;

export const updateCourseOfferingSchema = z.object({
  id: z.string().min(1, "Course offering ID is required"),
  totalWeeks: z
    .number()
    .min(1, "Must have at least 1 week")
    .max(20, "Cannot exceed 20 weeks")
    .optional(),
  isActive: z.boolean().optional(),
});

export type UpdateCourseOfferingInput = z.infer<
  typeof updateCourseOfferingSchema
>;

// ===========================
// ENROLLMENT SCHEMAS
// ===========================

export const enrollCourseSchema = z.object({
  courseOfferingId: z.string().min(1, "Course offering is required"),
});

export type EnrollCourseInput = z.infer<typeof enrollCourseSchema>;

export const bulkEnrollCoursesSchema = z.object({
  courseOfferingIds: z
    .array(z.string())
    .min(1, "Must select at least one course"),
});

export type BulkEnrollCoursesInput = z.infer<typeof bulkEnrollCoursesSchema>;

// ===========================
// ATTENDANCE SCHEMAS
// ===========================

export const markAttendanceSchema = z.object({
  enrollmentId: z.string().min(1, "Enrollment ID is required"),
  weekNumber: z
    .number()
    .min(1, "Week number must be at least 1")
    .max(20, "Week number cannot exceed 20"),
  isPresent: z.boolean(),
});

export type MarkAttendanceInput = z.infer<typeof markAttendanceSchema>;

export const bulkMarkAttendanceSchema = z.object({
  courseOfferingId: z.string().min(1, "Course offering ID is required"),
  weekNumber: z
    .number()
    .min(1, "Week number must be at least 1")
    .max(20, "Week number cannot exceed 20"),
  studentIds: z.array(z.string()).min(1, "Must select at least one student"),
});

export type BulkMarkAttendanceInput = z.infer<typeof bulkMarkAttendanceSchema>;

// ===========================
// QR CODE SCHEMAS
// ===========================

export const generateQRCodeSchema = z.object({
  courseOfferingId: z.string().min(1, "Course offering ID is required"),
  weekNumber: z
    .number()
    .min(1, "Week number must be at least 1")
    .max(20, "Week number cannot exceed 20"),
  validityMinutes: z
    .number()
    .min(1, "Validity must be at least 1 minute")
    .max(60, "Validity cannot exceed 60 minutes")
    .default(10),
  // Geolocation for 100m radius validation
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type GenerateQRCodeInput = z.infer<typeof generateQRCodeSchema>;

export const scanQRCodeSchema = z.object({
  qrData: z.string().min(1, "QR data is required"),
  // User's current geolocation
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export type ScanQRCodeInput = z.infer<typeof scanQRCodeSchema>;

// QR Code data structure
export const qrCodeDataSchema = z.object({
  courseOfferingId: z.string(),
  weekNumber: z.number(),
  timestamp: z.number(),
  expiresAt: z.number(),
  signature: z.string(),
  // Teacher's location when QR was generated
  latitude: z.number(),
  longitude: z.number(),
});

export type QRCodeData = z.infer<typeof qrCodeDataSchema>;

// ===========================
// FILTER & SORT SCHEMAS
// ===========================

export const attendanceFilterSchema = z.object({
  courseOfferingId: z.string().optional(),
  level: z.number().optional(),
  semester: z.enum(["FIRST", "SECOND"]).optional(),
  session: z.string().optional(),
  minAttendance: z.number().min(0).max(100).optional(),
  maxAttendance: z.number().min(0).max(100).optional(),
});

export type AttendanceFilterInput = z.infer<typeof attendanceFilterSchema>;

export const attendanceSortSchema = z.object({
  sortBy: z.enum([
    "name",
    "matricNumber",
    "attendancePercentage",
    "courseName",
  ]),
  sortOrder: z.enum(["asc", "desc"]).default("asc"),
});

export type AttendanceSortInput = z.infer<typeof attendanceSortSchema>;

// ===========================
// EXPORT SCHEMAS
// ===========================

export const exportAttendanceSchema = z.object({
  courseOfferingId: z.string().min(1, "Course offering ID is required"),
  format: z.enum(["excel", "pdf"]),
  includeStats: z.boolean().default(true),
});

export type ExportAttendanceInput = z.infer<typeof exportAttendanceSchema>;

// ===========================
// SEMESTER MANAGEMENT SCHEMAS
// ===========================

export const endSemesterSchema = z.object({
  courseOfferingId: z.string().min(1, "Course offering ID is required"),
});

export type EndSemesterInput = z.infer<typeof endSemesterSchema>;

// ===========================
// STUDENT STATUS SCHEMAS
// ===========================

export const updateStudentStatusSchema = z.object({
  status: z.enum(["ACTIVE", "EXTRA_YEAR", "GRADUATED", "DROPPED_OUT"]),
  carryoverCourses: z.array(z.string()).optional(), // For EXTRA_YEAR status
});

export type UpdateStudentStatusInput = z.infer<
  typeof updateStudentStatusSchema
>;

// ===========================
// ANALYTICS SCHEMAS
// ===========================

export const getAnalyticsSchema = z.object({
  courseOfferingId: z.string().optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(["week", "course", "student"]).optional(),
});

export type GetAnalyticsInput = z.infer<typeof getAnalyticsSchema>;

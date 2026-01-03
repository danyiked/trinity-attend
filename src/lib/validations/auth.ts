import { z } from "zod";

// ===========================
// COMMON SCHEMAS
// ===========================

export const emailSchema = z
  .string()
  .min(1, "Email is required")
  .email("Invalid email address");

export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
  .regex(/[a-z]/, "Password must contain at least one lowercase letter")
  .regex(/[0-9]/, "Password must contain at least one number");

export const nameSchema = z
  .string()
  .min(2, "Name must be at least 2 characters")
  .max(100, "Name must be less than 100 characters");

export const genderSchema = z.enum(["MALE", "FEMALE", "OTHER"]);

export const matricNumberSchema = z
  .string()
  .length(10, "Matric number must be exactly 10 digits")
  .regex(/^\d{10}$/, "Matric number must contain only digits");

// ===========================
// STUDENT SCHEMAS
// ===========================

export const studentSignupSchema = z.object({
  //  Personal Info
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  gender: genderSchema,
  matricNumber: matricNumberSchema,

  // Academic Info
  facultyId: z.string().min(1, "Faculty is required"),
  departmentId: z.string().min(1, "Department is required"),

  // Session Info
  programmeYears: z
    .number()
    .min(1, "Duration must be at least 1 year")
    .max(7, "Duration cannot exceed 7 years")
    .default(4),
  programmeStartYear: z
    .number()
    .min(2000, "Invalid start year")
    .max(new Date().getFullYear() + 1, "Start year cannot be in the future"),
  programmeEndYear: z
    .number()
    .min(2000, "Invalid end year")
    .max(new Date().getFullYear() + 10, "End year too far in the future"),

  currentLevel: z.preprocess(
    (val) => String(val),
    z.enum(["100", "200", "300", "400", "500", "600"])
  ).transform(Number),
  currentSemester: z.enum(["FIRST", "SECOND"]),
});

export type StudentSignupInput = z.infer<typeof studentSignupSchema>;

// ===========================
// LECTURER SCHEMAS
// ===========================

export const lecturerSignupSchema = z.object({
  // Personal Info
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  gender: genderSchema,

  // Professional Info
  lecturerTitle: z.string().optional(), // e.g., "Dr.", "Prof."
  position: z
    .string()
    .min(1, "Position is required"), // e.g., "HOD", "Senior Lecturer"

  // Academic Info
  facultyId: z.string().min(1, "Faculty is required"),
  departmentId: z.string().min(1, "Department is required"),
});

export type LecturerSignupInput = z.infer<typeof lecturerSignupSchema>;

// ===========================
// LOGIN SCHEMAS
// ===========================

export const studentLoginSchema = z.object({
  matricNumber: matricNumberSchema,
  password: z.string().min(1, "Password is required"),
});

export type StudentLoginInput = z.infer<typeof studentLoginSchema>;

export const lecturerLoginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password is required"),
});

export type LecturerLoginInput = z.infer<typeof lecturerLoginSchema>;

// ===========================
// PASSWORD RESET SCHEMAS
// ===========================

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Token is required"),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

// ===========================
// PROFILE UPDATE SCHEMAS
// ===========================

export const updateProfileSchema = z.object({
  name: nameSchema.optional(),
  image: z.string().url("Invalid image URL").optional(),
});

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: "New password must be different from current password",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

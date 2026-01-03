import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Calculate attendance percentage
 */
export function calculateAttendancePercentage(
  present: number,
  total: number
): number {
  if (total === 0) return 0;
  return Math.round((present / total) * 100);
}

/**
 * Check if attendance meets minimum requirement (75%)
 */
export function meetsAttendanceRequirement(percentage: number): boolean {
  return percentage >= 75;
}

/**
 * Format academic session (e.g., "2022/2026")
 */
export function formatAcademicSession(startYear: number, endYear: number): string {
  return `${startYear}/${endYear}`;
}

/**
 * Get current academic session based on current date and semester
 */
export function getCurrentAcademicSession(
  programStartYear: number,
  currentLevel: number
): string {
  const levelYearOffset = Math.floor((currentLevel - 100) / 100);
  const sessionStartYear = programStartYear + levelYearOffset;
  const sessionEndYear = sessionStartYear + 1;
  
  return formatAcademicSession(sessionStartYear, sessionEndYear);
}

/**
 * Get level display name
 */
export function getLevelDisplay(
  level: number,
  isFinalYear: boolean,
  isExtraYear: boolean
): string {
  if (isExtraYear) {
    return `${level}L Extra Year`;
  }
  if (isFinalYear) {
    return `${level}L Final Year`;
  }
  return `${level}L`;
}

/**
 * Check if student is in final year
 */
export function isFinalYear(
  currentLevel: number,
  courseDuration: number
): boolean {
  const finalLevel = courseDuration * 100;
  return currentLevel === finalLevel;
}

/**
 * Format matric number for display
 */
export function formatMatricNumber(matricNumber: string): string {
  return matricNumber.toUpperCase();
}

/**
 * Generate course code (e.g., CSC 111)
 */
export function formatCourseCode(code: string): string {
  return code.toUpperCase();
}

/**
 * Get semester display name
 */
export function getSemesterDisplay(semester: "FIRST" | "SECOND"): string {
  return semester === "FIRST" ? "First Semester" : "Second Semester";
}

/**
 * Calculate next level and semester
 */
export function getNextLevelAndSemester(
  currentLevel: number,
  currentSemester: "FIRST" | "SECOND"
): { nextLevel: number; nextSemester: "FIRST" | "SECOND" } {
  if (currentSemester === "FIRST") {
    return {
      nextLevel: currentLevel,
      nextSemester: "SECOND",
    };
  } else {
    return {
      nextLevel: currentLevel + 100,
      nextSemester: "FIRST",
    };
  }
}

/**
 * Parse academic session string to start and end years
 */
export function parseAcademicSession(session: string): {
  startYear: number;
  endYear: number;
} {
  const [startYear, endYear] = session.split("/").map(Number);
  return { startYear, endYear };
}

/**
 * Format date for display
 */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/**
 * Format time for display
 */
export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Get initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Validate matric number format (10 digits)
 */
export function isValidMatricNumber(matricNumber: string): boolean {
  const regex = /^\d{10}$/;
  return regex.test(matricNumber);
}

/**
 * Generate random secure token
 */
export function generateSecureToken(): string {
  return crypto.randomUUID();
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 * Returns distance in meters
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Check if user is within allowed radius (default 100m)
 */
export function isWithinAllowedRadius(
  userLat: number,
  userLon: number,
  targetLat: number,
  targetLon: number,
  maxDistanceMeters: number = 100
): boolean {
  const distance = calculateDistance(userLat, userLon, targetLat, targetLon);
  return distance <= maxDistanceMeters;
}

/**
 * Generate a URL-friendly slug from a string
 */
export function createSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w ]+/g, "")
    .replace(/ +/g, "-");
}

/**
 * Sleep utility for testing
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

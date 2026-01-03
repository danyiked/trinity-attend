"use server";

import prisma from "@/lib/db";

export async function getFaculties() {
  try {
    return await prisma.faculty.findMany({
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Error fetching faculties:", error);
    return [];
  }
}

export async function getDepartments(facultyId: string) {
  try {
    return await prisma.department.findMany({
      where: { facultyId },
      orderBy: { name: "asc" },
    });
  } catch (error) {
    console.error("Error fetching departments:", error);
    return [];
  }
}

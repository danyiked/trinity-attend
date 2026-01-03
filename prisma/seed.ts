import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // ===========================
  // CREATE FACULTIES
  // ===========================
  console.log("Creating faculties...");

  const scienceFaculty = await prisma.faculty.upsert({
    where: { id: "science-faculty" },
    update: {},
    create: {
      id: "science-faculty",
      name: "Science",
    },
  });

  const artsFaculty = await prisma.faculty.upsert({
    where: { id: "arts-faculty" },
    update: {},
    create: {
      id: "arts-faculty",
      name: "Arts",
    },
  });

  const commercialFaculty = await prisma.faculty.upsert({
    where: { id: "commercial-faculty" },
    update: {},
    create: {
      id: "commercial-faculty",
      name: "Commercial",
    },
  });

  console.log("✅ Faculties created");

  // ===========================
  // CREATE DEPARTMENTS
  // ===========================
  console.log("Creating departments...");

  // Science Departments
  const csDept = await prisma.department.upsert({
    where: { id: "cs-dept" },
    update: {},
    create: {
      id: "cs-dept",
      name: "Computer Science",
      facultyId: scienceFaculty.id,
      courseDuration: 4,
    },
  });

  await prisma.department.upsert({
    where: { id: "nursing-dept" },
    update: {},
    create: {
      id: "nursing-dept",
      name: "Nursing",
      facultyId: scienceFaculty.id,
      courseDuration: 5,
    },
  });

  await prisma.department.upsert({
    where: { id: "engineering-dept" },
    update: {},
    create: {
      id: "engineering-dept",
      name: "Engineering",
      facultyId: scienceFaculty.id,
      courseDuration: 5,
    },
  });

  // Arts Departments
  await prisma.department.upsert({
    where: { id: "masscomm-dept" },
    update: {},
    create: {
      id: "masscomm-dept",
      name: "Mass Communication",
      facultyId: artsFaculty.id,
      courseDuration: 4,
    },
  });

  await prisma.department.upsert({
    where: { id: "law-dept" },
    update: {},
    create: {
      id: "law-dept",
      name: "Law",
      facultyId: artsFaculty.id,
      courseDuration: 5,
    },
  });

  await prisma.department.upsert({
    where: { id: "intrel-dept" },
    update: {},
    create: {
      id: "intrel-dept",
      name: "International Relations",
      facultyId: artsFaculty.id,
      courseDuration: 4,
    },
  });

  // Commercial Departments
  await prisma.department.upsert({
    where: { id: "accounting-dept" },
    update: {},
    create: {
      id: "accounting-dept",
      name: "Accounting",
      facultyId: commercialFaculty.id,
      courseDuration: 4,
    },
  });

  await prisma.department.upsert({
    where: { id: "busadmin-dept" },
    update: {},
    create: {
      id: "busadmin-dept",
      name: "Business Administration",
      facultyId: commercialFaculty.id,
      courseDuration: 4,
    },
  });

  console.log("✅ Departments created");

  // ===========================
  // CREATE SAMPLE COURSES (Computer Science)
  // ===========================
  console.log("Creating sample Computer Science courses...");

  const csCourses = [
    // 100 Level
    { code: "CSC 111", title: "Introduction to Computer Science", level: 100, semester: "FIRST" },
    { code: "CSC 112", title: "Introduction to Problem Solving", level: 100, semester: "SECOND" },
    { code: "MTH 111", title: "General Mathematics I", level: 100, semester: "FIRST" },
    { code: "MTH 112", title: "General Mathematics II", level: 100, semester: "SECOND" },
    { code: "PHY 111", title: "General Physics I", level: 100, semester: "FIRST" },
    { code: "PHY 112", title: "General Physics II", level: 100, semester: "SECOND" },

    // 200 Level
    { code: "CSC 211", title: "Computer Programming I", level: 200, semester: "FIRST" },
    { code: "CSC 212", title: "Computer Programming II", level: 200, semester: "SECOND" },
    { code: "CSC 221", title: "Data Structures", level: 200, semester: "FIRST" },
    { code: "CSC 222", title: "Algorithms", level: 200, semester: "SECOND" },
    { code: "MTH 211", title: "Linear Algebra", level: 200, semester: "FIRST" },

    // 300 Level
    { code: "CSC 311", title: "Operating Systems", level: 300, semester: "FIRST" },
    { code: "CSC 312", title: "Database Systems", level: 300, semester: "SECOND" },
    { code: "CSC 321", title: "Software Engineering", level: 300, semester: "FIRST" },
    { code: "CSC 322", title: "Web Technologies", level: 300, semester: "SECOND" },
    { code: "CSC 331", title: "Computer Networks", level: 300, semester: "FIRST" },

    // 400 Level
    { code: "CSC 411", title: "Artificial Intelligence", level: 400, semester: "FIRST" },
    { code: "CSC 412", title: "Machine Learning", level: 400, semester: "SECOND" },
    { code: "CSC 421", title: "Compiler Construction", level: 400, semester: "FIRST" },
    { code: "CSC 422", title: "Mobile App Development", level: 400, semester: "SECOND" },
    { code: "CSC 499", title: "Final Year Project", level: 400, semester: "SECOND" },
  ];

  for (const course of csCourses) {
    await prisma.course.upsert({
      where: {
        departmentId_code_level_semester: {
          departmentId: csDept.id,
          code: course.code,
          level: course.level,
          semester: course.semester as "FIRST" | "SECOND",
        },
      },
      update: {},
      create: {
        code: course.code,
        title: course.title,
        level: course.level,
        semester: course.semester as "FIRST" | "SECOND",
        departmentId: csDept.id,
      },
    });
  }

  console.log("✅ Sample courses created");

  // ===========================
  // CREATE DEMO USERS
  // ===========================
  console.log("Creating demo users...");

  const hashedPassword = await bcrypt.hash("Demo@1234", 10);

  // Demo Lecturer
  const demoLecturer = await prisma.user.upsert({
    where: { email: "lecturer@demo.com" },
    update: {},
    create: {
      email: "lecturer@demo.com",
      name: "Dr. Obabueki",
      emailVerified: true,
      role: "LECTURER",
      gender: "MALE",
      lecturerTitle: "Dr.",
      position: "HOD",
    },
  });

  await prisma.account.create({
    data: {
      userId: demoLecturer.id,
      accountId: demoLecturer.id,
      providerId: "credentials",
      password: hashedPassword,
    }
  });

  await prisma.lecturerProfile.upsert({
    where: { userId: demoLecturer.id },
    update: {},
    create: {
      userId: demoLecturer.id,
      facultyId: scienceFaculty.id,
      departmentId: csDept.id,
    },
  });

  // Demo Student
  const demoStudent = await prisma.user.upsert({
    where: { email: "student@demo.com" },
    update: {},
    create: {
      email: "student@demo.com",
      name: "Jane Smith",
      emailVerified: true,
      role: "STUDENT",
      gender: "FEMALE",
      matricNumber: "2201110123",
    },
  });

  await prisma.account.create({
    data: {
      userId: demoStudent.id,
      accountId: demoStudent.id,
      providerId: "credentials",
      password: hashedPassword,
    }
  });

  await prisma.studentProfile.upsert({
    where: { userId: demoStudent.id },
    update: {},
    create: {
      userId: demoStudent.id,
      facultyId: scienceFaculty.id,
      departmentId: csDept.id,
      programmeStartYear: 2022,
      programmeEndYear: 2026,
      currentLevel: 200,
      currentSemester: "FIRST",
      status: "ACTIVE",
    },
  });

  console.log("✅ Demo users created");
  console.log("\n📝 Demo Credentials:");
  console.log("Lecturer: lecturer@demo.com / Demo@1234");
  console.log("Student: student@demo.com (or matric: 2201110123) / Demo@1234");

  console.log("\n✅ Database seed completed!");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

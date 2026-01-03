
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const facultyCount = await prisma.faculty.count();
  const departmentCount = await prisma.department.count();

  console.log(`Faculties: ${facultyCount}`);
  console.log(`Departments: ${departmentCount}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

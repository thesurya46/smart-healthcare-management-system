import bcrypt from 'bcrypt';
import { PrismaClient, RoleName } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const roles = await Promise.all(
    Object.values(RoleName).map((name) =>
      prisma.role.upsert({ where: { name }, update: {}, create: { name } })
    )
  );

  const adminRole = roles.find((r) => r.name === RoleName.ADMIN)!;
  const doctorRole = roles.find((r) => r.name === RoleName.DOCTOR)!;
  const patientRole = roles.find((r) => r.name === RoleName.PATIENT)!;

  const passwordHash = await bcrypt.hash('Admin@123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@healthcare.local' },
    update: {},
    create: {
      fullName: 'System Admin',
      email: 'admin@healthcare.local',
      passwordHash,
      roleId: adminRole.id,
      emailVerified: true,
    },
  });

  const department = await prisma.department.upsert({
    where: { name: 'General Medicine' },
    update: {},
    create: { name: 'General Medicine', description: 'General consultation and primary care' },
  });

  const doctorUser = await prisma.user.upsert({
    where: { email: 'doctor@healthcare.local' },
    update: {},
    create: {
      fullName: 'Dr. Sarah Lee',
      email: 'doctor@healthcare.local',
      passwordHash,
      roleId: doctorRole.id,
      emailVerified: true,
    },
  });

  await prisma.doctor.upsert({
    where: { userId: doctorUser.id },
    update: {},
    create: {
      userId: doctorUser.id,
      departmentId: department.id,
      specialization: 'Physician',
      licenseNumber: 'LIC-1001',
      availability: { weekdays: ['09:00-17:00'] },
    },
  });

  const patientUser = await prisma.user.upsert({
    where: { email: 'patient@healthcare.local' },
    update: {},
    create: {
      fullName: 'John Patient',
      email: 'patient@healthcare.local',
      passwordHash,
      roleId: patientRole.id,
      emailVerified: true,
    },
  });

  await prisma.patient.upsert({
    where: { userId: patientUser.id },
    update: {},
    create: {
      userId: patientUser.id,
      emergencyContact: '+1000000000',
      medicalHistory: 'No chronic illnesses',
    },
  });

  console.log(`Seed complete. Admin user id: ${admin.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

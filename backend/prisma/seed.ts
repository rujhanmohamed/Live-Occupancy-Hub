// backend/prisma/seed.ts
import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Clear existing data
  await prisma.attendanceRecord.deleteMany();
  await prisma.accessLog.deleteMany();
  await prisma.employeePermission.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.device.deleteMany();

  // 2. Create Admin User
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.employee.create({
    data: {
      name: 'Admin User',
      email: 'admin@example.com',
      password: adminPassword,
      department: 'Management',
      role: UserRole.ADMIN,
      shiftStart: '09:00:00',
      shiftEnd: '18:00:00',
    }
  });
  console.log('✅ Created Admin:', admin.email);

  // 3. Create Employees
  const defaultPassword = await bcrypt.hash('password123', 10);
  const employees = await Promise.all([
    prisma.employee.create({
      data: {
        name: 'Sarah Chen',
        email: 'sarah.c@example.com',
        password: defaultPassword,
        department: 'Engineering',
        role: UserRole.USER,
        shiftStart: '08:30:00',
        shiftEnd: '17:30:00',
      }
    }),
    prisma.employee.create({
      data: {
        name: 'Michael Ross',
        email: 'm.ross@example.com',
        password: defaultPassword,
        department: 'HR',
        role: UserRole.HR,
        shiftStart: '09:00:00',
        shiftEnd: '18:00:00',
      }
    }),
    prisma.employee.create({
      data: {
        name: 'Alex Rivera',
        email: 'alex.r@example.com',
        password: defaultPassword,
        department: 'Design',
        role: UserRole.USER,
        shiftStart: '10:00:00',
        shiftEnd: '19:00:00',
      }
    })
  ]);
  console.log(`✅ Created ${employees.length} additional employees`);

  // 4. Create Devices
  const devices = await Promise.all([
    prisma.device.create({
      data: {
        name: 'Main Entrance Scanner',
        location: 'Ground Floor Lobby',
        directionMode: 'smart_toggle',
        isOnline: true,
      }
    }),
    prisma.device.create({
      data: {
        name: 'Cafeteria Scanner',
        location: 'Floor 2',
        directionMode: 'smart_toggle',
        isOnline: true,
      }
    })
  ]);
  console.log(`✅ Created ${devices.length} devices`);

  console.log('🚀 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

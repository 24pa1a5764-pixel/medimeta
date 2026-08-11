import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // 1. Clean existing records
  await prisma.medicationHistory.deleteMany({});
  await prisma.reminder.deleteMany({});
  await prisma.medicine.deleteMany({});
  await prisma.caregiver.deleteMany({});
  await prisma.prescription.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('🧹 Cleaned existing database tables.');

  // 2. Create users
  const passwordHash = await bcrypt.hash('password123', 10);

  const patient = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john@medimate.com',
      passwordHash,
      phone: '+15550199',
    },
  });

  const caregiver = await prisma.user.create({
    data: {
      name: 'Sarah Smith',
      email: 'sarah@medimate.com',
      passwordHash,
      phone: '+15550188',
    },
  });

  console.log(`👤 Created patient: ${patient.email} & caregiver: ${caregiver.email}`);

  // 3. Establish caregiver connection
  await prisma.caregiver.create({
    data: {
      patientId: patient.id,
      caregiverId: caregiver.id,
      status: 'ACCEPTED',
    },
  });

  console.log('🔗 Linked John Doe and Sarah Smith as Patient -> Caregiver.');

  // 4. Create medicines for patient
  const now = new Date();

  // Medicine 1: Lisinopril (High Blood Pressure)
  const lisinopril = await prisma.medicine.create({
    data: {
      userId: patient.id,
      medicineName: 'Lisinopril',
      dosage: '10 mg',
      frequency: 'DAILY',
      startDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      instructions: 'Take in the morning on an empty stomach.',
      stockCount: 20,
      lowStockAlert: 5,
      reminders: {
        create: [
          { reminderTime: '08:00', isActive: true },
        ],
      },
    },
  });

  // Medicine 2: Metformin (Type 2 Diabetes) - LOW STOCK
  const metformin = await prisma.medicine.create({
    data: {
      userId: patient.id,
      medicineName: 'Metformin',
      dosage: '500 mg',
      frequency: 'DAILY',
      startDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      instructions: 'Take with dinner.',
      stockCount: 4,
      lowStockAlert: 10,
      reminders: {
        create: [
          { reminderTime: '20:00', isActive: true },
        ],
      },
    },
  });

  // Medicine 3: Atorvastatin (Cholesterol)
  const atorvastatin = await prisma.medicine.create({
    data: {
      userId: patient.id,
      medicineName: 'Atorvastatin',
      dosage: '20 mg',
      frequency: 'DAILY',
      startDate: new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000),
      instructions: 'Take before bedtime.',
      stockCount: 52,
      lowStockAlert: 10,
      reminders: {
        create: [
          { reminderTime: '22:00', isActive: true },
        ],
      },
    },
  });

  console.log('💊 Seeded John Doe\'s medications: Lisinopril, Metformin, Atorvastatin.');

  // 5. Populate Compliance History
  for (let i = 7; i >= 0; i--) {
    const logDate = new Date();
    logDate.setDate(logDate.getDate() - i);

    // Lisinopril
    if (i > 0 || logDate.getHours() >= 8) {
      await prisma.medicationHistory.create({
        data: {
          medicineId: lisinopril.id,
          status: 'TAKEN',
          takenTime: new Date(logDate.setHours(8, 5, 0)),
        },
      });
    }

    // Metformin
    if (i > 0 || logDate.getHours() >= 20) {
      let status = 'TAKEN';
      if (i === 2) status = 'SKIPPED';
      if (i === 5) status = 'MISSED';

      await prisma.medicationHistory.create({
        data: {
          medicineId: metformin.id,
          status,
          takenTime: new Date(logDate.setHours(20, 15, 0)),
        },
      });
    }

    // Atorvastatin
    if (i > 0 || logDate.getHours() >= 22) {
      let status = 'TAKEN';
      if (i === 4) status = 'MISSED';

      await prisma.medicationHistory.create({
        data: {
          medicineId: atorvastatin.id,
          status,
          takenTime: new Date(logDate.setHours(22, 0, 0)),
        },
      });
    }
  }

  console.log('📈 Seeded medication compliance logs for analytics plotting.');
  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

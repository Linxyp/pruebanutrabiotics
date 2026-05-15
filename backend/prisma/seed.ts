import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as pg from 'pg';
import * as bcrypt from 'bcrypt';

async function main() {
  console.log('🌱 Iniciando Seed...');

  // === CONFIGURACIÓN DEL ADAPTER (obligatorio en Prisma 7) ===
  const connectionString = process.env.DATABASE_URL || 
    "postgresql://admin:adminpassword@localhost:5432/nutrabiotics?schema=public";

  const pool = new pg.Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const hashedPassword = await bcrypt.hash('123456', 10);

    // ==================== USUARIOS ====================
    const admin = await prisma.user.upsert({
      where: { email: 'admin@test.com' },
      update: {},
      create: {
        email: 'admin@test.com',
        name: 'Admin Nutrabiotics',
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    const doctor = await prisma.user.upsert({
      where: { email: 'medico@test.com' },
      update: {},
      create: {
        email: 'medico@test.com',
        name: 'Dr. Carlos Mendoza',
        password: hashedPassword,
        role: 'MEDICO',
      },
    });

    const patient = await prisma.user.upsert({
      where: { email: 'paciente@test.com' },
      update: {},
      create: {
        email: 'paciente@test.com',
        name: 'María González',
        password: hashedPassword,
        role: 'PACIENTE',
      },
    });

    // ==================== RECETAS DE EJEMPLO ====================
    await prisma.prescription.createMany({
      data: [
        { patientId: patient.id, doctorId: doctor.id, notes: "Tomar preferiblemente en ayunas", status: "PENDING" },
        { patientId: patient.id, doctorId: doctor.id, notes: "1 x 2 días, cada 8 horas", status: "PENDING" },
        { patientId: patient.id, doctorId: doctor.id, notes: "Completar tratamiento", status: "CONSUMED" },
      ],
    });

    const prescriptions = await prisma.prescription.findMany();

    for (const prescription of prescriptions) {
      await prisma.prescriptionItem.createMany({
        data: [
          { prescriptionId: prescription.id, name: "Losartan 50mg", dosage: "1 cada 24 horas" },
          { prescriptionId: prescription.id, name: "Acetaminofén 500mg", dosage: "1 cada 8 horas" },
        ],
      });
    }

    console.log('✅ Seed completado con éxito!');
    console.log('👤 Usuarios creados');
    console.log('📋 Recetas + ítems creados');

  } catch (error) {
    console.error('❌ Error en el seed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main();
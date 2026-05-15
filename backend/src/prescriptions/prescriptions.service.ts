import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';
import PDFDocument from 'pdfkit';

@Injectable()
export class PrescriptionsService {
  constructor(private prisma: PrismaService) {}

  // 1. CREAR PRESCRIPCIÓN
  async create(dto: CreatePrescriptionDto, doctorId: string) {
    return this.prisma.prescription.create({
      data: {
        notes: dto.notes,
        doctorId: doctorId,
        patientId: dto.patientId,
        items: {
          create: dto.items,
        },
      },
      include: { items: true },
    });
  }

  // 2. LISTADO PARA PACIENTES
  async findAllByPatient(patientId: string, skip = 0, take = 10) {
    return this.prisma.prescription.findMany({
      where: { patientId },
      include: { doctor: { select: { name: true } }, items: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  // 3. LISTADO PARA MÉDICOS
  async findAllByDoctor(doctorId: string, skip = 0, take = 10) {
    return this.prisma.prescription.findMany({
      where: { doctorId },
      include: { items: true, patient: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  // NUEVO: LISTADO GLOBAL PARA EL ADMIN
  // Esto permite que el Admin vea absolutamente todas las recetas del sistema
  async findAll(skip = 0, take = 20) {
    return this.prisma.prescription.findMany({
      include: { 
        items: true, 
        patient: { select: { name: true, email: true } },
        doctor: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    });
  }

  // NUEVO: OBTENER TODOS LOS PACIENTES
  // Para que el médico pueda seleccionar a cualquier paciente en el formulario
  async findAllPatients() {
    return this.prisma.user.findMany({
      where: { role: 'PACIENTE' },
      select: { id: true, name: true, email: true },
      orderBy: { name: 'asc' }
    });
  }

  // 4. MARCAR COMO CONSUMIDA
  async markAsConsumed(id: string) {
    return this.prisma.prescription.update({
      where: { id },
      data: { status: 'CONSUMED' },
    });
  }

  // 5. MÉTRICAS PARA ADMIN
  async getAdminMetrics(from?: string, to?: string) {
    const dateFilter: any = {};
    
    if (from || to) {
      dateFilter.createdAt = {};
      if (from) dateFilter.createdAt.gte = new Date(from);
      if (to) {
        const endOfDay = new Date(to);
        endOfDay.setHours(23, 59, 59, 999);
        dateFilter.createdAt.lte = endOfDay;
      }
    }

    const [doctors, patients, total, pending, consumed] = await Promise.all([
      this.prisma.user.count({ where: { role: 'MEDICO' } }),
      this.prisma.user.count({ where: { role: 'PACIENTE' } }),
      this.prisma.prescription.count({ where: dateFilter }),
      this.prisma.prescription.count({ where: { ...dateFilter, status: 'PENDING' } }),
      this.prisma.prescription.count({ where: { ...dateFilter, status: 'CONSUMED' } }),
    ]);

    const prescriptions = await this.prisma.prescription.findMany({
      where: dateFilter,
      select: { createdAt: true },
    });

    const groups = prescriptions.reduce((acc, curr) => {
      const day = curr.createdAt.toISOString().split('T')[0];
      acc[day] = (acc[day] || 0) + 1;
      return acc;
    }, {});

    const seriesByDay = Object.keys(groups).map(date => ({
      date,
      count: groups[date]
    })).sort((a, b) => a.date.localeCompare(b.date));

    return {
      totalDoctors: doctors,
      totalPatients: patients,
      totalPrescriptions: total,
      pendingPrescriptions: pending,
      consumedPrescriptions: consumed,
      seriesByDay,
    };
  }

  // 6. GENERACIÓN DE PDF OFICIAL
  async generatePDF(id: string): Promise<Buffer> {
    const prescription = await this.prisma.prescription.findUnique({
      where: { id },
      include: {
        doctor: { select: { name: true, email: true } },
        patient: { select: { name: true, email: true } },
        items: true,
      },
    });

    if (!prescription) throw new NotFoundException('Prescripción no encontrada');

    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        const chunks: Buffer[] = [];

        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', (err) => reject(err));

        doc.rect(0, 0, doc.page.width, 100).fill('#003366');
        doc.fillColor('#FFFFFF').fontSize(25).font('Helvetica-Bold').text('NUTRABIOTICS', 50, 40);
        doc.fontSize(12).font('Helvetica').text('RECETA MÉDICA DIGITAL', 50, 70);

        doc.fillColor('#000000').moveDown(4);
        doc.fontSize(10).text(`ID: ${prescription.id.toUpperCase()}`, { align: 'right' });
        doc.text(`Fecha: ${new Date(prescription.createdAt).toLocaleDateString()}`, { align: 'right' });
        
        doc.moveDown(2);
        doc.fontSize(14).font('Helvetica-Bold').text('INFORMACIÓN GENERAL');
        doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
        doc.moveDown();

        const doctorName = prescription.doctor?.name || 'Médico no registrado';
        const patientName = prescription.patient?.name || 'Paciente no registrado';

        doc.fontSize(11).font('Helvetica-Bold').text('MÉDICO: ', { continued: true })
           .font('Helvetica').text(doctorName);
        doc.font('Helvetica-Bold').text('PACIENTE: ', { continued: true })
           .font('Helvetica').text(patientName);
        
        doc.moveDown(2);
        doc.fontSize(14).font('Helvetica-Bold').text('MEDICAMENTOS Y DOSIS');
        doc.moveDown();

        if (prescription.items && prescription.items.length > 0) {
          prescription.items.forEach((item, index) => {
            doc.fontSize(12).font('Helvetica-Bold').text(`${index + 1}. ${item.name}`);
            doc.fontSize(10).font('Helvetica').text(`   Dosis: ${item.dosage || 'No indicada'}`);
            doc.moveDown(0.5);
          });
        } else {
          doc.fontSize(11).text('No se registraron medicamentos.');
        }

        doc.moveDown(2);
        doc.fontSize(11).font('Helvetica-Bold').text('NOTAS MÉDICAS:');
        doc.font('Helvetica').text(prescription.notes || 'Sin observaciones.');

        doc.moveDown(5);
        const lineY = doc.y;
        doc.moveTo(350, lineY).lineTo(550, lineY).stroke();
        doc.fontSize(10).text('Firma Digital Autorizada', 350, lineY + 5, { width: 200, align: 'center' });

        doc.end();
      } catch (err) {
        reject(err);
      }
    });
  }
}
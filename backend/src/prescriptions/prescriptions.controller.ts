import { 
  Controller, 
  Post, 
  Body, 
  Get, 
  Param, 
  Patch, 
  UseGuards, 
  Request, 
  ForbiddenException, 
  Res, 
  Query 
} from '@nestjs/common';
import { PrescriptionsService } from './prescriptions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreatePrescriptionDto } from './dto/create-prescription.dto';

@Controller('prescriptions')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  // 1. LISTA DE PACIENTES (RUTA FIJA - SIEMPRE ARRIBA)
  @UseGuards(JwtAuthGuard)
  @Get('patients/list')
  async getPatientsList() {
    console.log('--- Solicitud de lista de pacientes recibida ---');
    return this.prescriptionsService.findAllPatients();
  }

  // 2. MÉTRICAS (RUTA FIJA)
  @UseGuards(JwtAuthGuard)
  @Get('metrics')
  async getMetrics(@Request() req: any, @Query('from') from?: string, @Query('to') to?: string) {
    if (req.user.role !== 'ADMIN') throw new ForbiddenException('Solo admins');
    return this.prescriptionsService.getAdminMetrics(from, to);
  }

  // 3. MIS PRESCRIPCIONES
  @UseGuards(JwtAuthGuard)
  @Get('my-prescriptions')
  async getMyPrescriptions(@Request() req: any, @Query('skip') skip?: string, @Query('take') take?: string) {
    const s = skip ? parseInt(skip) : 0;
    const t = take ? parseInt(take) : 20;

    if (req.user.role === 'ADMIN') return this.prescriptionsService.findAll(s, t);
    if (req.user.role === 'PACIENTE') return this.prescriptionsService.findAllByPatient(req.user.userId, s, t);
    return this.prescriptionsService.findAllByDoctor(req.user.userId, s, t);
  }

  // 4. (POST)
  @UseGuards(JwtAuthGuard)
  @Post()
  async create(@Body() createDto: CreatePrescriptionDto, @Request() req: any) {
    if (req.user.role !== 'MEDICO') throw new ForbiddenException('Solo médicos');
    return this.prescriptionsService.create(createDto, req.user.userId);
  }

  // 5. PDF (CON PARÁMETRO :id)
  @UseGuards(JwtAuthGuard)
  @Get(':id/pdf')
  async downloadPDF(@Param('id') id: string, @Res() res: any) {
    const buffer = await this.prescriptionsService.generatePDF(id);
    res.set({ 
      'Content-Type': 'application/pdf', 
      'Content-Disposition': `attachment; filename=receta-${id}.pdf` 
    });
    res.end(buffer);
  }

  // 6. CONSUMIR
  @UseGuards(JwtAuthGuard)
  @Patch(':id/consume')
  async consume(@Param('id') id: string) {
    return this.prescriptionsService.markAsConsumed(id);
  }
}
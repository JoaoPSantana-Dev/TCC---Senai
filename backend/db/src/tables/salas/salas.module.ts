import { Module } from '@nestjs/common';
import { SalasService } from './salas.service';
import { SalasController } from './salas.controller';
import { PrismaModule } from '../../prisma/prisma.module';
import { LoginModule } from '../../modulos/login/login.module';

@Module({
  imports: [PrismaModule, LoginModule],
  controllers: [SalasController],
  providers: [SalasService],
})
export class SalasModule {}
import { Module } from '@nestjs/common';
import { LoginModule } from '../../modulos/login/login.module';
import { HorariosAulaController } from './horarios-aula.controller';
import { HorariosAulaService } from './horarios-aula.service';

@Module({
  imports: [LoginModule], // traz o JwtService e os guards
  controllers: [HorariosAulaController],
  providers: [HorariosAulaService],
})
export class HorariosAulaModule {}

import { Module } from '@nestjs/common';
import { PaginasController } from './paginas.controller';
import { PaginasService } from './paginas.service';
import { LoginModule } from '../../modulos/login/login.module';

@Module({
  imports: [LoginModule], // traz o JwtService e os guards
  controllers: [PaginasController],
  providers: [PaginasService],
})
export class PaginasModule {}

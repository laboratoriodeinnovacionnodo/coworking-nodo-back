import { Module } from '@nestjs/common';
import { PantallaController } from './pantalla.controller';
import { PantallaService } from './pantalla.service';

@Module({
  controllers: [PantallaController],
  providers: [PantallaService],
})
export class PantallaModule {}

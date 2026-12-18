import { ScheduleModule } from '@nestjs/schedule';
import { OcupacionModule } from './ocupacion/ocupacion.module';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AreaModule } from './area/area.module';
import { UsuarioModule } from './usuario/usuario.module';
import { ReservaModule } from './reserva/reserva.module';
import { PrismaModule } from 'prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { PantallaModule } from './pantalla/pantalla.module';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    AreaModule,
    UsuarioModule,
    ReservaModule,
    AuthModule,
    OcupacionModule,
    PantallaModule,
  ],
})
export class AppModule {}

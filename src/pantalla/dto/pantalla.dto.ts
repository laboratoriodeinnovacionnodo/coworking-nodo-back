import { Ala, TipoContenido } from '@prisma/client';
import { PartialType } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
} from 'class-validator';

export class CreatePantallaDto {
  @IsString()
  nombre: string;

  @IsEnum(Ala)
  ala: Ala;

  @IsOptional()
  @IsBoolean()
  activa?: boolean;
}

export class UpdatePantallaDto extends PartialType(CreatePantallaDto) {}

export class CreateItemDto {
  @IsEnum(TipoContenido)
  tipo: TipoContenido;

  @IsUrl({ require_tld: false })
  url: string;

  @IsOptional()
  @IsString()
  titulo?: string;

  /** Segundos que se muestra una imagen o web (los videos duran lo que duran). */
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3600)
  duracionSeg?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  orden?: number;

  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

export class UpdateItemDto extends PartialType(CreateItemDto) {}

-- CreateEnum
CREATE TYPE "Ala" AS ENUM ('ALA1', 'ALA2');

-- CreateEnum
CREATE TYPE "TipoContenido" AS ENUM ('IMAGEN', 'VIDEO');

-- CreateTable
CREATE TABLE "Pantalla" (
    "id" SERIAL NOT NULL,
    "nombre" TEXT NOT NULL,
    "ala" "Ala" NOT NULL,
    "slug" TEXT NOT NULL,
    "activa" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pantalla_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PantallaItem" (
    "id" SERIAL NOT NULL,
    "pantallaId" INTEGER NOT NULL,
    "tipo" "TipoContenido" NOT NULL,
    "url" TEXT NOT NULL,
    "titulo" TEXT,
    "duracionSeg" INTEGER NOT NULL DEFAULT 10,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PantallaItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pantalla_slug_key" ON "Pantalla"("slug");

-- CreateIndex
CREATE INDEX "PantallaItem_pantallaId_orden_idx" ON "PantallaItem"("pantallaId", "orden");

-- AddForeignKey
ALTER TABLE "PantallaItem" ADD CONSTRAINT "PantallaItem_pantallaId_fkey" FOREIGN KEY ("pantallaId") REFERENCES "Pantalla"("id") ON DELETE CASCADE ON UPDATE CASCADE;

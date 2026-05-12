/*
  Warnings:

  - You are about to drop the column `disponible` on the `mesas` table. All the data in the column will be lost.
  - Added the required column `fechaActualizacion` to the `mesas` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `pedidos` DROP FOREIGN KEY `pedidos_mesaId_fkey`;

-- AlterTable
ALTER TABLE `mesas` DROP COLUMN `disponible`,
    ADD COLUMN `estado` ENUM('DISPONIBLE', 'EN_SERVICIO', 'OCUPADA') NOT NULL DEFAULT 'DISPONIBLE',
    ADD COLUMN `fechaActualizacion` DATETIME(3) NOT NULL;

-- AlterTable
ALTER TABLE `pedidos` ADD COLUMN `nombreCliente` VARCHAR(191) NULL,
    MODIFY `mesaId` INTEGER NULL;

-- AddForeignKey
ALTER TABLE `pedidos` ADD CONSTRAINT `pedidos_mesaId_fkey` FOREIGN KEY (`mesaId`) REFERENCES `mesas`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

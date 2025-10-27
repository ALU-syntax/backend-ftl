-- CreateTable
CREATE TABLE `Unit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,

    UNIQUE INDEX `Unit_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Ruang` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `kapasitas` INTEGER NOT NULL,

    UNIQUE INDEX `Ruang_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RuanganUnit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `unitId` INTEGER NOT NULL,
    `ruanganId` INTEGER NOT NULL,

    UNIQUE INDEX `RuanganUnit_unitId_ruanganId_key`(`unitId`, `ruanganId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Konsumsi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,

    UNIQUE INDEX `Konsumsi_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Rapat` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `unitId` INTEGER NOT NULL,
    `ruanganId` INTEGER NOT NULL,
    `kapasitas_ruangan` INTEGER NOT NULL,
    `tgl_rapat` DATETIME(3) NOT NULL,
    `waktu_mulai` VARCHAR(8) NOT NULL,
    `waktu_selesai` VARCHAR(8) NOT NULL,
    `jumlah_peserta` INTEGER NOT NULL,
    `nominal_konsumsi` INTEGER NOT NULL,
    `startAt` DATETIME(3) NOT NULL,
    `endAt` DATETIME(3) NOT NULL,

    INDEX `Rapat_ruanganId_startAt_endAt_idx`(`ruanganId`, `startAt`, `endAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RapatKonsumsi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `rapatId` INTEGER NOT NULL,
    `konsumsiId` INTEGER NOT NULL,

    UNIQUE INDEX `RapatKonsumsi_rapatId_konsumsiId_key`(`rapatId`, `konsumsiId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `RuanganUnit` ADD CONSTRAINT `RuanganUnit_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `Unit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RuanganUnit` ADD CONSTRAINT `RuanganUnit_ruanganId_fkey` FOREIGN KEY (`ruanganId`) REFERENCES `Ruang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Rapat` ADD CONSTRAINT `Rapat_unitId_fkey` FOREIGN KEY (`unitId`) REFERENCES `Unit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Rapat` ADD CONSTRAINT `Rapat_ruanganId_fkey` FOREIGN KEY (`ruanganId`) REFERENCES `Ruang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RapatKonsumsi` ADD CONSTRAINT `RapatKonsumsi_rapatId_fkey` FOREIGN KEY (`rapatId`) REFERENCES `Rapat`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RapatKonsumsi` ADD CONSTRAINT `RapatKonsumsi_konsumsiId_fkey` FOREIGN KEY (`konsumsiId`) REFERENCES `Konsumsi`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

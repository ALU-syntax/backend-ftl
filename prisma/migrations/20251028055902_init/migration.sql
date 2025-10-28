-- CreateTable
CREATE TABLE `unit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,

    UNIQUE INDEX `unit_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ruang` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `kapasitas` INTEGER NOT NULL,

    UNIQUE INDEX `ruang_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ruangan_unit` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `unit_id` INTEGER NOT NULL,
    `ruangan_id` INTEGER NOT NULL,

    UNIQUE INDEX `ruangan_unit_unit_id_ruangan_id_key`(`unit_id`, `ruangan_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `konsumsi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,

    UNIQUE INDEX `konsumsi_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rapat` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `unit_id` INTEGER NOT NULL,
    `ruangan_id` INTEGER NOT NULL,
    `kapasitas_ruangan` INTEGER NOT NULL,
    `tgl_rapat` DATETIME(3) NOT NULL,
    `waktu_mulai` VARCHAR(8) NOT NULL,
    `waktu_selesai` VARCHAR(8) NOT NULL,
    `jumlah_peserta` INTEGER NOT NULL,
    `nominal_konsumsi` INTEGER NOT NULL,
    `start_at` DATETIME(3) NOT NULL,
    `end_at` DATETIME(3) NOT NULL,

    INDEX `rapat_ruangan_id_start_at_end_at_idx`(`ruangan_id`, `start_at`, `end_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rapat_konsumsi` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `rapat_id` INTEGER NOT NULL,
    `konsumsi_id` INTEGER NOT NULL,

    UNIQUE INDEX `rapat_konsumsi_rapat_id_konsumsi_id_key`(`rapat_id`, `konsumsi_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `ruangan_unit` ADD CONSTRAINT `ruangan_unit_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `unit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ruangan_unit` ADD CONSTRAINT `ruangan_unit_ruangan_id_fkey` FOREIGN KEY (`ruangan_id`) REFERENCES `ruang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rapat` ADD CONSTRAINT `rapat_unit_id_fkey` FOREIGN KEY (`unit_id`) REFERENCES `unit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rapat` ADD CONSTRAINT `rapat_ruangan_id_fkey` FOREIGN KEY (`ruangan_id`) REFERENCES `ruang`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rapat_konsumsi` ADD CONSTRAINT `rapat_konsumsi_rapat_id_fkey` FOREIGN KEY (`rapat_id`) REFERENCES `rapat`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rapat_konsumsi` ADD CONSTRAINT `rapat_konsumsi_konsumsi_id_fkey` FOREIGN KEY (`konsumsi_id`) REFERENCES `konsumsi`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- ============================================================
-- TahfidzRU - MySQL Database Schema
-- Domain: ponpestahfidzroudlotululum.ponpes.id
-- Konversi dari PostgreSQL (Supabase) ke MySQL
-- Import via phpMyAdmin di cPanel RumahWeb
-- ============================================================

SET FOREIGN_KEY_CHECKS = 0;
SET NAMES utf8mb4;

-- ============================================================
-- 1. TABEL USERS (gabungan profiles + auth.users Supabase)
-- ============================================================
CREATE TABLE IF NOT EXISTS `users` (
    `id`            CHAR(36)     NOT NULL,
    `email`         VARCHAR(255) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name`     VARCHAR(255),
    `role`          ENUM('admin','pengurus','pengajar','wali') NOT NULL DEFAULT 'wali',
    `is_approved`   TINYINT(1)   NOT NULL DEFAULT 0,
    `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 2. TABEL SANTRI
-- ============================================================
CREATE TABLE IF NOT EXISTS `santri` (
    `id`            CHAR(36)     NOT NULL,
    `nis`           VARCHAR(50)  NOT NULL,
    `name`          VARCHAR(255) NOT NULL,
    `class_name`    VARCHAR(100),
    `type`          ENUM('Mukim','Non-Mukim') NOT NULL DEFAULT 'Mukim',
    `birth_date`    DATE,
    `address`       TEXT,
    `wali_id`       CHAR(36),
    `photo_url`     VARCHAR(500),
    `tahfidz_level` ENUM('yanbua','binnadzhor','bilghoib') NOT NULL DEFAULT 'yanbua',
    `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `updated_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `santri_nis` (`nis`),
    FOREIGN KEY (`wali_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 3. TABEL ABSENSI
-- ============================================================
CREATE TABLE IF NOT EXISTS `absensi` (
    `id`         CHAR(36)   NOT NULL,
    `santri_id`  CHAR(36)   NOT NULL,
    `date`       DATE       NOT NULL,
    `session`    ENUM('Shubuh','Subuh','Dzuhur','Ashar','Maghrib','Isya') NOT NULL DEFAULT 'Shubuh',
    `type`       ENUM('berjamaah','tahfidz') NOT NULL DEFAULT 'tahfidz',
    `status`     ENUM('Hadir','Izin','Sakit','Alpa') NOT NULL,
    `note`       TEXT,
    `created_at` DATETIME   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `absensi_unique` (`santri_id`,`date`,`session`,`type`),
    FOREIGN KEY (`santri_id`) REFERENCES `santri`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 4. TABEL TAHFIDZ (setoran hafalan)
-- ============================================================
CREATE TABLE IF NOT EXISTS `tahfidz` (
    `id`            CHAR(36)     NOT NULL,
    `santri_id`     CHAR(36)     NOT NULL,
    `session`       ENUM('Shubuh','Ashar','Maghrib') NOT NULL DEFAULT 'Shubuh',
    `setoran_level` ENUM('yanbua','binnadzhor','bilghoib'),
    `surah`         VARCHAR(255) NOT NULL,
    `from_ayat`     INT,
    `to_ayat`       INT,
    `type`          VARCHAR(100),
    `fluency`       VARCHAR(100),
    `setoran_mode`  ENUM('per_juz','per_halaman') NOT NULL DEFAULT 'per_halaman',
    `note`          TEXT,
    `created_at`    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    FOREIGN KEY (`santri_id`) REFERENCES `santri`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 5. TABEL KURIKULUM
-- ============================================================
CREATE TABLE IF NOT EXISTS `kurikulum` (
    `id`          CHAR(36)     NOT NULL,
    `subject`     VARCHAR(255) NOT NULL,
    `description` TEXT,
    `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 6. TABEL NILAI
-- ============================================================
CREATE TABLE IF NOT EXISTS `nilai` (
    `id`           CHAR(36)     NOT NULL,
    `santri_id`    CHAR(36)     NOT NULL,
    `kurikulum_id` CHAR(36)     NOT NULL,
    `score`        DECIMAL(5,2) NOT NULL,
    `description`  TEXT,
    `date`         DATE         NOT NULL,
    `created_at`   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    FOREIGN KEY (`santri_id`)    REFERENCES `santri`(`id`)    ON DELETE CASCADE,
    FOREIGN KEY (`kurikulum_id`) REFERENCES `kurikulum`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 7. TABEL TRANSACTIONS (uang jajan)
-- ============================================================
CREATE TABLE IF NOT EXISTS `transactions` (
    `id`          CHAR(36)      NOT NULL,
    `santri_id`   CHAR(36)      NOT NULL,
    `amount`      DECIMAL(12,2) NOT NULL,
    `type`        VARCHAR(100)  NOT NULL,
    `status`      ENUM('Pending','Paid','Cancelled') DEFAULT 'Paid',
    `description` TEXT,
    `date`        DATE          NOT NULL,
    `created_at`  DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    FOREIGN KEY (`santri_id`) REFERENCES `santri`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 8. TABEL IJAZAH
-- ============================================================
CREATE TABLE IF NOT EXISTS `ijazah` (
    `id`               CHAR(36)     NOT NULL,
    `santri_id`        CHAR(36)     NOT NULL,
    `school_name`      TEXT,
    `school_subtitle`  TEXT,
    `certificate_type` VARCHAR(255) DEFAULT 'Ijazah Kehormatan',
    `intro_text`       TEXT,
    `title`            TEXT         NOT NULL,
    `statement_text`   TEXT,
    `pencapaian`       TEXT,
    `predikat`         VARCHAR(100) DEFAULT 'Mumtaz',
    `location`         VARCHAR(255) DEFAULT 'Cihanjuang, Parongpong',
    `left_sign_name`   VARCHAR(255),
    `left_sign_title`  VARCHAR(255) DEFAULT 'Pengasuh Pesantren',
    `left_sign_image`  VARCHAR(500),
    `right_sign_name`  VARCHAR(255),
    `right_sign_title` VARCHAR(255) DEFAULT 'Ketua Program Tahfidz',
    `right_sign_image` VARCHAR(500),
    `is_published`     TINYINT(1)   NOT NULL DEFAULT 0,
    `issue_date`       DATE         NOT NULL,
    `created_at`       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    UNIQUE KEY `ijazah_santri` (`santri_id`),
    FOREIGN KEY (`santri_id`) REFERENCES `santri`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 9. TABEL AGENDA
-- ============================================================
CREATE TABLE IF NOT EXISTS `agenda` (
    `id`          CHAR(36)     NOT NULL,
    `title`       VARCHAR(255) NOT NULL,
    `description` TEXT,
    `date`        DATE         NOT NULL,
    `time`        TIME         DEFAULT '08:00:00',
    `location`    VARCHAR(255),
    `photo_url`   VARCHAR(500),
    `is_active`   TINYINT(1)   NOT NULL DEFAULT 1,
    `created_at`  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 10. TABEL HERO SLIDES (beranda)
-- ============================================================
CREATE TABLE IF NOT EXISTS `hero_slides` (
    `id`         CHAR(36)     NOT NULL,
    `type`       ENUM('image','video') NOT NULL DEFAULT 'image',
    `media_url`  VARCHAR(500) NOT NULL,
    `poster_url` VARCHAR(500),
    `alt`        VARCHAR(255) NOT NULL,
    `caption`    TEXT,
    `sort_order` INT          NOT NULL DEFAULT 0,
    `is_active`  TINYINT(1)  NOT NULL DEFAULT 1,
    `created_at` DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 11. TABEL GALERI ITEMS
-- ============================================================
CREATE TABLE IF NOT EXISTS `galeri_items` (
    `id`          CHAR(36)     NOT NULL,
    `title`       VARCHAR(255) NOT NULL,
    `category`    VARCHAR(100) NOT NULL DEFAULT 'Kegiatan',
    `image_url`   VARCHAR(500) NOT NULL,
    `description` TEXT,
    `sort_order`  INT          NOT NULL DEFAULT 0,
    `is_active`   TINYINT(1)  NOT NULL DEFAULT 1,
    `created_at`  DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================
-- 12. TABEL CAMPUS SETTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS `campus_settings` (
    `key`        VARCHAR(100) NOT NULL,
    `value`      TEXT         NOT NULL,
    `updated_at` DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (`key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `campus_settings` (`key`, `value`) VALUES
('footer_desc',      'Mencetak generasi penghafal Al-Quran yang berakhlak mulia, unggul dalam ilmu pengetahuan, dan siap menghadapi tantangan zaman.'),
('footer_address',   'Cihanjuang Parongpong KBB, Jawa Barat'),
('footer_phone',     '(022) 1234567'),
('footer_email',     'info@roudlotululum.com'),
('footer_instagram', 'https://instagram.com/roudlotululum'),
('footer_copyright', '© 2026 Pondok Pesantren Roudlotul Ulum. Hak Cipta Dilindungi.');

SET FOREIGN_KEY_CHECKS = 1;

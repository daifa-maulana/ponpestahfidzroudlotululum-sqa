-- PATCH: Tabel yang mungkin belum ada
-- Jalankan di phpMyAdmin > SQL

SET FOREIGN_KEY_CHECKS = 0;

-- Table: hero_slides
CREATE TABLE IF NOT EXISTS hero_slides (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NULL,
    subtitle VARCHAR(255) NULL,
    description TEXT NULL,
    image_url VARCHAR(500) NULL,
    media_url VARCHAR(500) NULL,
    poster_url VARCHAR(500) NULL,
    alt VARCHAR(255) NULL,
    caption TEXT NULL,
    type VARCHAR(20) NOT NULL DEFAULT 'image',
    button_text VARCHAR(100) NULL,
    button_link VARCHAR(255) NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: galeri_items
CREATE TABLE IF NOT EXISTS galeri_items (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL DEFAULT 'Kegiatan',
    image_url VARCHAR(500) NOT NULL,
    caption TEXT NULL,
    sort_order INT NOT NULL DEFAULT 0,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: agenda
CREATE TABLE IF NOT EXISTS agenda (
    id VARCHAR(36) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    date DATE NOT NULL,
    time VARCHAR(50) NULL,
    location VARCHAR(255) NULL,
    image_url VARCHAR(500) NULL,
    category VARCHAR(100) NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: kurikulum
CREATE TABLE IF NOT EXISTS kurikulum (
    id VARCHAR(36) PRIMARY KEY,
    code VARCHAR(50) NULL,
    subject VARCHAR(255) NOT NULL,
    category VARCHAR(100) NULL,
    semester VARCHAR(50) NULL,
    description TEXT NULL,
    is_active TINYINT(1) NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: nilai
CREATE TABLE IF NOT EXISTS nilai (
    id VARCHAR(36) PRIMARY KEY,
    santri_id VARCHAR(36) NOT NULL,
    kurikulum_id VARCHAR(36) NOT NULL,
    score DECIMAL(5, 2) NOT NULL,
    description TEXT NULL,
    date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (santri_id) REFERENCES santri(id) ON DELETE CASCADE,
    FOREIGN KEY (kurikulum_id) REFERENCES kurikulum(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: transactions
CREATE TABLE IF NOT EXISTS transactions (
    id VARCHAR(36) PRIMARY KEY,
    santri_id VARCHAR(36) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    type ENUM('Uang Masuk', 'Uang Keluar') NOT NULL,
    status ENUM('Paid', 'Pending', 'Failed') NOT NULL DEFAULT 'Paid',
    description TEXT NULL,
    date DATE NOT NULL,
    created_by VARCHAR(36) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (santri_id) REFERENCES santri(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: settings
CREATE TABLE IF NOT EXISTS settings (
    `key` VARCHAR(100) PRIMARY KEY,
    `value` LONGTEXT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: ijazah
CREATE TABLE IF NOT EXISTS ijazah (
    id VARCHAR(36) PRIMARY KEY,
    santri_id VARCHAR(36) NOT NULL,
    school_name VARCHAR(255) NOT NULL,
    school_subtitle VARCHAR(255) NULL,
    certificate_type VARCHAR(100) NOT NULL,
    intro_text TEXT NULL,
    title VARCHAR(255) NOT NULL,
    pencapaian TEXT NULL,
    predikat VARCHAR(50) NULL,
    location VARCHAR(255) NULL,
    left_sign_name VARCHAR(255) NULL,
    left_sign_title VARCHAR(255) NULL,
    right_sign_name VARCHAR(255) NULL,
    right_sign_title VARCHAR(255) NULL,
    is_published TINYINT(1) NOT NULL DEFAULT 1,
    issue_date DATE NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (santri_id) REFERENCES santri(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;


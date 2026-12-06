
CREATE TABLE IF NOT EXISTS `galeri_items` (
  `id` varchar(36) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL DEFAULT 'Kegiatan',
  `image_url` text NOT NULL,
  `description` text DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

ALTER TABLE `hero_slides`
  ADD COLUMN IF NOT EXISTS `type` enum('image','video') NOT NULL DEFAULT 'image' AFTER `id`,
  ADD COLUMN IF NOT EXISTS `media_url` text DEFAULT NULL AFTER `type`,
  ADD COLUMN IF NOT EXISTS `poster_url` text DEFAULT NULL AFTER `media_url`,
  ADD COLUMN IF NOT EXISTS `alt` varchar(255) DEFAULT NULL AFTER `poster_url`,
  ADD COLUMN IF NOT EXISTS `caption` text DEFAULT NULL AFTER `alt`,
  ADD COLUMN IF NOT EXISTS `sort_order` int(11) NOT NULL DEFAULT 0 AFTER `caption`;

UPDATE `hero_slides` SET `media_url` = `image_url` WHERE `media_url` IS NULL AND `image_url` IS NOT NULL;

-- Tidak menghapus data yang sudah ada (aman untuk update online)
INSERT IGNORE INTO `galeri_items` (`id`, `title`, `category`, `image_url`, `description`, `sort_order`, `is_active`) VALUES
('galeri-1', 'Dokumentasi Kegiatan 1', 'Kegiatan', '/uploads/galeri/1781411983510-5j8osy.jpeg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 0, 1),
('galeri-2', 'Dokumentasi Kegiatan 2', 'Kegiatan', '/uploads/galeri/1781417210468-y5ukmx.jpeg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 1, 1),
('galeri-3', 'Dokumentasi Kegiatan 3', 'Kegiatan', '/uploads/galeri/1784040324518-5ifctr.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 2, 1),
('galeri-4', 'Dokumentasi Kegiatan 4', 'Kegiatan', '/uploads/galeri/1784040568735-w7pnrz.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 3, 1),
('galeri-5', 'Dokumentasi Kegiatan 5', 'Kegiatan', '/uploads/galeri/1784573825637-fat9np.png', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 4, 1),
('galeri-6', 'Dokumentasi Kegiatan 6', 'Kegiatan', '/uploads/galeri/1784771654926-pvlyvs.png', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 5, 1),
('galeri-7', 'Dokumentasi Kegiatan 7', 'Kegiatan', '/uploads/galeri/1785232153802-51q4nb.png', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 6, 1),
('galeri-8', 'Dokumentasi Kegiatan 8', 'Kegiatan', '/uploads/galeri/1785846644400-kek71u.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 7, 1),
('galeri-9', 'Dokumentasi Kegiatan 9', 'Kegiatan', '/uploads/galeri/1785846646177-4x9251.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 8, 1),
('galeri-10', 'Dokumentasi Kegiatan 10', 'Kegiatan', '/uploads/galeri/1785846664605-fa4whu.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 9, 1),
('galeri-11', 'Dokumentasi Kegiatan 11', 'Kegiatan', '/uploads/galeri/1785846669879-xjj1cn.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 10, 1),
('galeri-12', 'Dokumentasi Kegiatan 12', 'Kegiatan', '/uploads/galeri/1785846676229-o0g3h1.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 11, 1),
('galeri-13', 'Dokumentasi Kegiatan 13', 'Kegiatan', '/uploads/galeri/1785846680660-cnm4d7.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 12, 1),
('galeri-14', 'Dokumentasi Kegiatan 14', 'Kegiatan', '/uploads/galeri/1786378878635-8sy66k.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 13, 1),
('galeri-15', 'Dokumentasi Kegiatan 15', 'Kegiatan', '/uploads/galeri/1786378933278-neoxrc.jpg', 'Dokumentasi kegiatan santri Pondok Pesantren Roudlotul Ulum', 14, 1);

-- Tidak menghapus data slide yang sudah ada
INSERT IGNORE INTO `hero_slides` (`id`, `type`, `media_url`, `poster_url`, `alt`, `caption`, `sort_order`, `is_active`) VALUES
('hero-1', 'image', '/uploads/hero/1781411924219-h4ldl8.jpeg', NULL, 'Banner Slide 1', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 0, 1),
('hero-2', 'image', '/uploads/hero/1781417191141-ldxw12.jpeg', NULL, 'Banner Slide 2', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 1, 1),
('hero-3', 'image', '/uploads/hero/1782932412417-vn7ik2.webp', NULL, 'Banner Slide 3', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 2, 1),
('hero-4', 'image', '/uploads/hero/1782932475380-7j0bz2.jpg', NULL, 'Banner Slide 4', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 3, 1),
('hero-5', 'image', '/uploads/hero/1782932493959-3v02xv.jpg', NULL, 'Banner Slide 5', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 4, 1),
('hero-6', 'image', '/uploads/hero/1782932507569-qflxyy.jpg', NULL, 'Banner Slide 6', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 5, 1),
('hero-7', 'image', '/uploads/hero/1782932924853-6t0l19.png', NULL, 'Banner Slide 7', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 6, 1),
('hero-8', 'image', '/uploads/hero/1782933135245-k646jg.png', NULL, 'Banner Slide 8', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 7, 1),
('hero-9', 'image', '/uploads/hero/1784039244487-ikln8k.jpg', NULL, 'Banner Slide 9', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 8, 1),
('hero-10', 'image', '/uploads/hero/1784039279077-o96en9.jpg', NULL, 'Banner Slide 10', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 9, 1),
('hero-11', 'image', '/uploads/hero/1784039334593-24l9cx.jpg', NULL, 'Banner Slide 11', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 10, 1),
('hero-12', 'image', '/uploads/hero/1784039349532-4yscg9.jpg', NULL, 'Banner Slide 12', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 11, 1),
('hero-13', 'image', '/uploads/hero/1786378846701-04t9yu.jpg', NULL, 'Banner Slide 13', 'Pondok Pesantren Tahfidz Roudlotul ''Ulum', 12, 1);

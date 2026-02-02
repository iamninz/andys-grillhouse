-- MySQL Database Dump for Andy's Grillhouse
-- Converted from PostgreSQL
-- Database: andys_grillhouse

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET time_zone = "+00:00";

--
-- Database: `andys_grillhouse`
--

-- --------------------------------------------------------

--
-- Table structure for table `menu_categories`
--

CREATE TABLE IF NOT EXISTS `menu_categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `order` int(11) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `menu_categories_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `menu_items`
--

CREATE TABLE IF NOT EXISTS `menu_items` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `description` varchar(1000) NOT NULL,
  `price` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `image` varchar(500) DEFAULT NULL,
  `tags` json DEFAULT NULL,
  `is_special` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `menu_items_category_fk` FOREIGN KEY (`category_id`) REFERENCES `menu_categories` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reservations`
--

CREATE TABLE IF NOT EXISTS `reservations` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `table_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `phone` varchar(50) NOT NULL,
  `date` varchar(10) NOT NULL,
  `time` varchar(5) NOT NULL,
  `guests` int(11) NOT NULL,
  `special_requests` varchar(1000) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'pending',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `table_id` (`table_id`),
  CONSTRAINT `reservations_table_fk` FOREIGN KEY (`table_id`) REFERENCES `tables` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE IF NOT EXISTS `sessions` (
  `session_id` varchar(128) NOT NULL,
  `expires` int(11) unsigned NOT NULL,
  `data` mediumtext,
  PRIMARY KEY (`session_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `tables`
--

CREATE TABLE IF NOT EXISTS `tables` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(255) NOT NULL,
  `capacity` int(11) NOT NULL,
  `x` int(11) NOT NULL,
  `y` int(11) NOT NULL,
  `width` int(11) NOT NULL,
  `height` int(11) NOT NULL,
  `shape` varchar(50) NOT NULL DEFAULT 'circle',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `zone` varchar(100) NOT NULL DEFAULT 'Main',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tables`
--

INSERT INTO `tables` (`id`, `name`, `capacity`, `x`, `y`, `width`, `height`, `shape`, `is_active`, `zone`) VALUES
(5, 'T2 (2)', 2, 140, 120, 80, 50, 'rectangle', 1, 'Bar'),
(6, 'T1 (2)', 2, 40, 120, 80, 50, 'rectangle', 1, 'Bar'),
(8, 'T3', 4, 240, 100, 50, 120, 'rectangle', 1, 'Bar'),
(9, 'T4', 4, 320, 100, 50, 120, 'rectangle', 1, 'Bar'),
(11, 'T5', 4, 400, 100, 50, 120, 'rectangle', 1, 'Bar'),
(12, 'T6', 4, 480, 100, 50, 120, 'rectangle', 1, 'Bar'),
(13, 'T7 (2)', 2, 400, 480, 80, 50, 'rectangle', 1, 'Front Dining Area'),
(14, 'T8 (2)', 2, 500, 480, 80, 50, 'rectangle', 1, 'Front Dining Area'),
(15, 'T9 (2)', 2, 600, 480, 80, 50, 'rectangle', 1, 'Front Dining Area'),
(16, 'T10', 4, 420, 320, 50, 120, 'rectangle', 1, 'Front Dining Area'),
(17, 'T11', 4, 520, 320, 50, 120, 'rectangle', 1, 'Front Dining Area'),
(18, 'T12', 4, 620, 320, 50, 120, 'rectangle', 1, 'Front Dining Area'),
(19, 'T14 (2)', 2, 720, 400, 80, 50, 'rectangle', 1, 'Front Dining Area'),
(20, 'T13 (2)', 2, 720, 320, 80, 50, 'rectangle', 1, 'Front Dining Area'),
(21, 'T15 (3)', 3, 880, 200, 60, 60, 'circle', 1, 'Outside'),
(22, 'T16 (3)', 3, 880, 300, 60, 60, 'circle', 1, 'Outside'),
(23, 'T17 (3)', 3, 880, 400, 60, 60, 'circle', 1, 'Outside');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE IF NOT EXISTS `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_username_unique` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `username`, `password`, `is_admin`) VALUES
(1, 'admin', '978974f1e5eece92d56d1812a633350e2c2ccd004da9ea2848333c479d1060bac6164bc187d233057451078e1601a1ccc1290519df40187ed674262561112bf9.08f1ac6497d3acccd8ba148be2fdf105', 1);

-- --------------------------------------------------------

--
-- Table structure for table `blocked_dates`
--

CREATE TABLE IF NOT EXISTS `blocked_dates` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `date` varchar(10) NOT NULL,
  `reason` varchar(500) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `blocked_dates_date_unique` (`date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `instagram_posts`
--

CREATE TABLE IF NOT EXISTS `instagram_posts` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `image_url` varchar(1000) NOT NULL,
  `permalink` varchar(1000) NOT NULL,
  `caption` varchar(2000) NOT NULL,
  `media_type` varchar(20) NOT NULL DEFAULT 'image',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Auto-increment values for tables
--

ALTER TABLE `menu_categories` AUTO_INCREMENT=1;
ALTER TABLE `menu_items` AUTO_INCREMENT=1;
ALTER TABLE `reservations` AUTO_INCREMENT=15;
ALTER TABLE `tables` AUTO_INCREMENT=24;
ALTER TABLE `users` AUTO_INCREMENT=2;
ALTER TABLE `blocked_dates` AUTO_INCREMENT=1;
ALTER TABLE `instagram_posts` AUTO_INCREMENT=1;

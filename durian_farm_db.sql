-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: localhost
-- Generation Time: Nov 28, 2026 at 05:46 PM
-- Server version: 10.4.28-MariaDB
-- PHP Version: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `durian_farm_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `activity_photos`
--

CREATE TABLE `activity_photos` (
  `id` char(36) NOT NULL,
  `activity_type` varchar(50) NOT NULL,
  `activity_id` char(36) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `thumbnail_path` varchar(500) DEFAULT NULL,
  `file_name` varchar(255) DEFAULT NULL,
  `mime_type` varchar(100) DEFAULT NULL,
  `file_size_bytes` bigint(20) UNSIGNED DEFAULT NULL,
  `width` int(10) UNSIGNED DEFAULT NULL,
  `height` int(10) UNSIGNED DEFAULT NULL,
  `caption` text DEFAULT NULL,
  `uploaded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `agricultural_products`
--

CREATE TABLE `agricultural_products` (
  `id` char(36) NOT NULL,
  `category_id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `brand` varchar(120) DEFAULT NULL,
  `active_ingredient` varchar(150) DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `agricultural_products`
--

INSERT INTO `agricultural_products` (`id`, `category_id`, `name`, `brand`, `active_ingredient`, `unit`, `description`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f410-82af-7235-b3ea-f597415ebe4f', '01a1f410-82a8-78bc-87fd-63926df90208', 'NPK Mutiara 16-16-16', NULL, NULL, 'kg', 'Pupuk majemuk seimbang untuk fase vegetatif dan generatif', 1, '2026-11-19 06:48:05', '2026-11-19 06:48:05', NULL),
('01a1f410-82b1-7c31-a67b-27d6cba53a62', '01a1f410-82a8-78bc-87fd-63926df90208', 'Pupuk Kandang Kambing Fermentasi', NULL, NULL, 'kg', 'Bahan organik pembenah struktur tanah dan mikroorganisme', 1, '2026-11-19 06:48:05', '2026-11-19 06:48:05', NULL),
('01a1f410-82b5-7195-9d6b-7dfc8d5fbb98', '01a1f410-82aa-7d26-8ef5-663e18927cd9', 'Antracol 70 WP (Fungisida)', NULL, NULL, 'gram', 'Fungisida kontak berspektrum luas pengendali busuk akar dan jamur daun', 1, '2026-11-19 06:48:05', '2026-11-19 06:48:05', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `action` varchar(50) NOT NULL,
  `table_name` varchar(100) NOT NULL,
  `record_id` varchar(100) NOT NULL,
  `old_values` longtext DEFAULT NULL,
  `new_values` longtext DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `table_name`, `record_id`, `old_values`, `new_values`, `ip_address`, `user_agent`, `created_at`) VALUES
(1, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'created', 'villages', '01a1f2e9-b9fd-78b0-91e3-81e35a978177', NULL, '{\"name\":\"Baseh\",\"district\":\"Kedungbanteng\",\"regency\":\"Banyumas\",\"province\":\"Jawa Tengah\",\"id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 01:26:06'),
(2, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'created', 'blocks', '01a1f2ea-3636-72f5-a39b-dc16d7fa4131', NULL, '{\"village_id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\",\"name\":\"A15\",\"area_hectares\":1000,\"description\":\"anjay mabarrrrr\",\"id\":\"01a1f2ea-3636-72f5-a39b-dc16d7fa4131\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 01:26:38'),
(3, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'created', 'gardens', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', NULL, '{\"block_id\":\"01a1f2ea-3636-72f5-a39b-dc16d7fa4131\",\"name\":\"slawi\",\"area_hectares\":120,\"latitude\":1,\"longitude\":1,\"address\":\"G6RX+M77 Teluk, Banyumas Regency, Central Java\",\"description\":null,\"id\":\"01a1f3f1-4b81-7bc2-9f63-60e07d0eb386\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 06:13:59'),
(4, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'created', 'trees', '01a1f3f5-2db1-7ca3-97d0-f285f7352cdf', NULL, '{\"garden_id\":\"01a1f3f1-4b81-7bc2-9f63-60e07d0eb386\",\"variety_id\":\"01a1f3f3-5419-7f12-866d-e5a0d03805df\",\"tree_code\":\"1\",\"tree_name\":\"gatau\",\"planted_at\":\"2026-02-11 00:00:00\",\"status\":\"active\",\"latitude\":1,\"longitude\":1,\"notes\":\"m\",\"id\":\"01a1f3f5-2db1-7ca3-97d0-f285f7352cdf\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 06:18:13'),
(5, NULL, 'created', 'villages', '01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', NULL, '{\"name\":\"Desa Cikidang\",\"district\":\"Cikidang\",\"regency\":\"Sukabumi\",\"province\":\"Jawa Barat\",\"id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:46:37'),
(6, NULL, 'created', 'blocks', '01a1f40f-2cab-7a6a-8d56-518496094995', NULL, '{\"name\":\"Blok A - Harapan\",\"village_id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\",\"area_hectares\":12.5,\"description\":\"Blok varietas unggulan ekspor\",\"id\":\"01a1f40f-2cab-7a6a-8d56-518496094995\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:46:37'),
(7, NULL, 'created', 'gardens', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', NULL, '{\"name\":\"Kebun Durian Bukit Makmur\",\"block_id\":\"01a1f40f-2cab-7a6a-8d56-518496094995\",\"area_hectares\":5.5,\"address\":\"Lereng Bukit Makmur Kav. 1-10, Cikidang\",\"latitude\":-6.912345,\"longitude\":106.823456,\"description\":\"Kebun percontohan durian premium dengan sistem irigasi tetes\",\"id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:46:37'),
(8, NULL, 'created', 'trees', '01a1f410-8276-7b58-8d70-680e4387deac', NULL, '{\"tree_code\":\"MK-001\",\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"variety_id\":\"01a1f40f-2cbc-7d37-8302-d0b0f5e12c57\",\"tree_name\":\"Pohon Musang King Inti 1\",\"planted_at\":\"2022-11-19 00:00:00\",\"planting_age_months\":48,\"initial_diameter_cm\":22.5,\"initial_height_m\":5.2,\"initial_canopy_width_m\":4,\"latitude\":-6.91235,\"longitude\":106.82346,\"status\":\"active\",\"notes\":\"Pohon induk produktivitas tinggi\",\"id\":\"01a1f410-8276-7b58-8d70-680e4387deac\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:05'),
(9, NULL, 'created', 'tree_qr_codes', '01a1f410-828e-739d-8a8c-ddab85204937', NULL, '{\"tree_id\":\"01a1f410-8276-7b58-8d70-680e4387deac\",\"public_token\":\"QSbd89l5nnkXUqSMYOKYvlSCNQfteAhilCGuG45Z\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/QSbd89l5nnkXUqSMYOKYvlSCNQfteAhilCGuG45Z\",\"generated_at\":\"2026-11-19 13:48:05\",\"is_active\":true,\"id\":\"01a1f410-828e-739d-8a8c-ddab85204937\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:05'),
(10, NULL, 'created', 'trees', '01a1f410-8292-77eb-8390-924dc002b36a', NULL, '{\"tree_code\":\"DH-001\",\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"variety_id\":\"01a1f40f-2cc0-7164-a042-b2d8e84b4ef2\",\"tree_name\":\"Pohon Duri Hitam Unggul 1\",\"planted_at\":\"2023-11-19 00:00:00\",\"planting_age_months\":36,\"initial_diameter_cm\":18,\"initial_height_m\":4.5,\"initial_canopy_width_m\":3.5,\"latitude\":-6.9124,\"longitude\":106.8235,\"status\":\"active\",\"notes\":\"Fase pembungaan awal\",\"id\":\"01a1f410-8292-77eb-8390-924dc002b36a\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:05'),
(11, NULL, 'created', 'tree_qr_codes', '01a1f410-829a-7758-ab89-f418b63e71ed', NULL, '{\"tree_id\":\"01a1f410-8292-77eb-8390-924dc002b36a\",\"public_token\":\"165Ha33pAXw7jl2l04tDDT1NJGQq9VMA1CCHVtIG\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/165Ha33pAXw7jl2l04tDDT1NJGQq9VMA1CCHVtIG\",\"generated_at\":\"2026-11-19 13:48:05\",\"is_active\":true,\"id\":\"01a1f410-829a-7758-ab89-f418b63e71ed\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:05'),
(12, NULL, 'created', 'trees', '01a1f410-829f-7620-97c2-5e52fdba25b9', NULL, '{\"tree_code\":\"BW-001\",\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"variety_id\":\"01a1f3f3-5419-7f12-866d-e5a0d03805df\",\"tree_name\":\"Pohon Bawor Blok A\",\"planted_at\":\"2024-11-19 00:00:00\",\"planting_age_months\":24,\"initial_diameter_cm\":14.5,\"initial_height_m\":3.8,\"initial_canopy_width_m\":2.9,\"latitude\":-6.91245,\"longitude\":106.82355,\"status\":\"monitoring\",\"notes\":\"Pemulihan pasca pemangkasan tunas air\",\"id\":\"01a1f410-829f-7620-97c2-5e52fdba25b9\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:05'),
(13, NULL, 'created', 'tree_qr_codes', '01a1f410-82a3-7b12-843d-4a79be2a2992', NULL, '{\"tree_id\":\"01a1f410-829f-7620-97c2-5e52fdba25b9\",\"public_token\":\"rPrbHx4sh3jT6EfA9NETXKTYLZqeFh5vw4TBCWax\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/rPrbHx4sh3jT6EfA9NETXKTYLZqeFh5vw4TBCWax\",\"generated_at\":\"2026-11-19 13:48:05\",\"is_active\":true,\"id\":\"01a1f410-82a3-7b12-843d-4a79be2a2992\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:05'),
(14, NULL, 'created', 'users', '01a1f410-8834-730e-b635-1dd8fd43fd1d', NULL, '{\"email\":\"superadmin@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"name\":\"Super Administrator\",\"phone\":\"081234567801\",\"is_active\":true,\"id\":\"01a1f410-8834-730e-b635-1dd8fd43fd1d\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(15, NULL, 'created', 'users', '01a1f410-8841-7e28-bddb-d6aab81353c0', NULL, '{\"email\":\"admin_kebun@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"name\":\"Admin Operasional Perkebunan\",\"phone\":\"081234567802\",\"is_active\":true,\"id\":\"01a1f410-8841-7e28-bddb-d6aab81353c0\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(16, NULL, 'created', 'users', '01a1f410-884b-70e1-a1fd-905b0b92200a', NULL, '{\"email\":\"manager@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"name\":\"Ir. Bambang Santoso (Pengelola)\",\"phone\":\"081234567803\",\"is_active\":true,\"id\":\"01a1f410-884b-70e1-a1fd-905b0b92200a\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(17, NULL, 'created', 'users', '01a1f410-8852-74f1-aaaa-7c50ea43a39c', NULL, '{\"email\":\"petani@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"name\":\"Suryono (Petani Lapangan)\",\"phone\":\"081234567804\",\"is_active\":true,\"id\":\"01a1f410-8852-74f1-aaaa-7c50ea43a39c\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(18, NULL, 'created', 'block_farmers', '01a1f410-8865-77ef-87ba-a4e6f3f5a255', NULL, '{\"block_id\":\"01a1f40f-2cab-7a6a-8d56-518496094995\",\"farmer_id\":\"01a1f410-885f-7e6a-9bdd-0ad8dcb12dae\",\"assignment_date\":\"2026-05-19 00:00:00\",\"id\":\"01a1f410-8865-77ef-87ba-a4e6f3f5a255\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(19, NULL, 'created', 'garden_farmers', '01a1f410-886c-7041-8145-8460f909ba39', NULL, '{\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"farmer_id\":\"01a1f410-885f-7e6a-9bdd-0ad8dcb12dae\",\"assignment_date\":\"2026-05-19 00:00:00\",\"id\":\"01a1f410-886c-7041-8145-8460f909ba39\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(20, NULL, 'created', 'users', '01a1f410-886f-7fef-abef-28b68b425637', NULL, '{\"email\":\"pemilik@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"name\":\"H. Rahmat Hidayat (Pemilik Kebun)\",\"phone\":\"081234567805\",\"is_active\":true,\"id\":\"01a1f410-886f-7fef-abef-28b68b425637\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(21, NULL, 'created', 'garden_owners', '01a1f410-887d-7072-8ee4-ed5949d6f8f7', NULL, '{\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"owner_id\":\"01a1f410-8878-7672-aa02-650ee7de230d\",\"ownership_percentage\":100,\"start_date\":\"2021-11-19 00:00:00\",\"id\":\"01a1f410-887d-7072-8ee4-ed5949d6f8f7\"}', '127.0.0.1', 'Symfony', '2026-11-19 06:48:06'),
(22, '01a1f410-884b-70e1-a1fd-905b0b92200a', 'created', 'tree_qr_codes', '01a1f415-3aab-7189-b535-5399c5a4f537', NULL, '{\"tree_id\":\"01a1f3f5-2db1-7ca3-97d0-f285f7352cdf\",\"public_token\":\"y4eEkxNR9GOATJ0gH0NKZt9VleADrZVq4JkbspZu\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/y4eEkxNR9GOATJ0gH0NKZt9VleADrZVq4JkbspZu\",\"generated_at\":\"2026-11-19 13:53:14\",\"is_active\":true,\"id\":\"01a1f415-3aab-7189-b535-5399c5a4f537\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 06:53:14'),
(23, '01a1f410-884b-70e1-a1fd-905b0b92200a', 'created', 'trees', '01a1f45d-5182-71ce-83cd-a49ddf86324f', NULL, '{\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"variety_id\":\"01a1f40f-2cbc-7d37-8302-d0b0f5e12c57\",\"tree_code\":\"2\",\"tree_name\":\"gatau\",\"planted_at\":\"3211-02-12 00:00:00\",\"status\":\"active\",\"latitude\":1,\"longitude\":2,\"notes\":null,\"id\":\"01a1f45d-5182-71ce-83cd-a49ddf86324f\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 08:11:58'),
(24, '01a1f410-884b-70e1-a1fd-905b0b92200a', 'created', 'tree_qr_codes', '01a1f45d-639b-7178-877c-0bf3a11dd8a0', NULL, '{\"tree_id\":\"01a1f45d-5182-71ce-83cd-a49ddf86324f\",\"public_token\":\"pP8TeAnrnGUfz30GOVIJSmGoi6TRj73i4bNNxIrU\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/pP8TeAnrnGUfz30GOVIJSmGoi6TRj73i4bNNxIrU\",\"generated_at\":\"2026-11-19 15:12:03\",\"is_active\":true,\"id\":\"01a1f45d-639b-7178-877c-0bf3a11dd8a0\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-19 08:12:03'),
(25, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'created', 'trees', '01a20679-7f19-7f60-979f-41a4397fb69c', NULL, '{\"garden_id\":\"01a1f3f1-4b81-7bc2-9f63-60e07d0eb386\",\"variety_id\":\"01a1f3f3-5419-7f12-866d-e5a0d03805df\",\"tree_code\":\"5\",\"tree_name\":\"gatau\",\"planted_at\":\"2022-02-22 00:00:00\",\"status\":\"active\",\"photo_path\":null,\"latitude\":1,\"longitude\":1,\"notes\":null,\"tree_identity_number\":\"01-01-01-BW-0001\",\"id\":\"01a20679-7f19-7f60-979f-41a4397fb69c\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 20:35:55'),
(26, '01a1f410-886f-7fef-abef-28b68b425637', 'deleted', 'blocks', '01a1f40f-2cab-7a6a-8d56-518496094995', '{\"id\":\"01a1f40f-2cab-7a6a-8d56-518496094995\",\"village_id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\",\"name\":\"Blok A - Harapan\",\"block_code\":null,\"area_hectares\":\"12.5000\",\"description\":\"Blok varietas unggulan ekspor\",\"approval_status\":\"approved\",\"requested_by\":null,\"deleted_at\":\"2026-11-23T03:38:13.000000Z\",\"gardens_count\":1,\"trees_count\":4}', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 20:38:13'),
(27, NULL, 'created', 'blocks', '01a2067e-2d7a-703d-b624-aa21ca7c7eed', NULL, '{\"name\":\"Blok A - Harapan\",\"village_id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\",\"area_hectares\":12.5,\"description\":\"Blok varietas unggulan ekspor\",\"id\":\"01a2067e-2d7a-703d-b624-aa21ca7c7eed\",\"block_code\":\"02\",\"approval_status\":\"approved\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(28, NULL, 'created', 'gardens', '01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', NULL, '{\"name\":\"Kebun Durian Bukit Makmur\",\"block_id\":\"01a2067e-2d7a-703d-b624-aa21ca7c7eed\",\"area_hectares\":5.5,\"address\":\"Lereng Bukit Makmur Kav. 1-10, Cikidang\",\"latitude\":-6.912345,\"longitude\":106.823456,\"description\":\"Kebun percontohan durian premium dengan sistem irigasi tetes\",\"id\":\"01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b\",\"garden_code\":\"01\",\"status\":\"active\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(29, NULL, 'created', 'trees', '01a2067e-2db3-78d4-b6c3-c6760ad5f1a2', NULL, '{\"tree_code\":\"MK-001\",\"garden_id\":\"01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b\",\"variety_id\":\"01a1f40f-2cbc-7d37-8302-d0b0f5e12c57\",\"tree_name\":\"Pohon Musang King Inti 1\",\"planted_at\":\"2022-11-23 00:00:00\",\"planting_age_months\":48,\"initial_diameter_cm\":22.5,\"initial_height_m\":5.2,\"initial_canopy_width_m\":4,\"latitude\":-6.91235,\"longitude\":106.82346,\"status\":\"active\",\"notes\":\"Pohon induk produktivitas tinggi\",\"tree_identity_number\":\"02-02-01-MK-0001\",\"id\":\"01a2067e-2db3-78d4-b6c3-c6760ad5f1a2\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(30, NULL, 'created', 'tree_qr_codes', '01a2067e-2dbe-7b3f-80bb-deab9d036c16', NULL, '{\"tree_id\":\"01a2067e-2db3-78d4-b6c3-c6760ad5f1a2\",\"public_token\":\"hlu6qf3HeIPkGjzH2gWnmUnZUK6nwqzx6KY9ZHW9\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/hlu6qf3HeIPkGjzH2gWnmUnZUK6nwqzx6KY9ZHW9\",\"generated_at\":\"2026-11-23 03:41:02\",\"is_active\":true,\"id\":\"01a2067e-2dbe-7b3f-80bb-deab9d036c16\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(31, NULL, 'created', 'trees', '01a2067e-2dc8-7c28-9b2a-158f807107a3', NULL, '{\"tree_code\":\"DH-001\",\"garden_id\":\"01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b\",\"variety_id\":\"01a1f40f-2cc0-7164-a042-b2d8e84b4ef2\",\"tree_name\":\"Pohon Duri Hitam Unggul 1\",\"planted_at\":\"2023-11-23 00:00:00\",\"planting_age_months\":36,\"initial_diameter_cm\":18,\"initial_height_m\":4.5,\"initial_canopy_width_m\":3.5,\"latitude\":-6.9124,\"longitude\":106.8235,\"status\":\"active\",\"notes\":\"Fase pembungaan awal\",\"tree_identity_number\":\"02-02-01-DH-0001\",\"id\":\"01a2067e-2dc8-7c28-9b2a-158f807107a3\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(32, NULL, 'created', 'tree_qr_codes', '01a2067e-2dcd-7062-bcff-f3f4c4e596e4', NULL, '{\"tree_id\":\"01a2067e-2dc8-7c28-9b2a-158f807107a3\",\"public_token\":\"GnsjICos5pKmhRxiahuZgVkcMrotRiiVj1EAJ496\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/GnsjICos5pKmhRxiahuZgVkcMrotRiiVj1EAJ496\",\"generated_at\":\"2026-11-23 03:41:02\",\"is_active\":true,\"id\":\"01a2067e-2dcd-7062-bcff-f3f4c4e596e4\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(33, NULL, 'created', 'trees', '01a2067e-2dd6-7953-9195-1431c5c8a768', NULL, '{\"tree_code\":\"BW-001\",\"garden_id\":\"01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b\",\"variety_id\":\"01a1f3f3-5419-7f12-866d-e5a0d03805df\",\"tree_name\":\"Pohon Bawor Blok A\",\"planted_at\":\"2024-11-23 00:00:00\",\"planting_age_months\":24,\"initial_diameter_cm\":14.5,\"initial_height_m\":3.8,\"initial_canopy_width_m\":2.9,\"latitude\":-6.91245,\"longitude\":106.82355,\"status\":\"monitoring\",\"notes\":\"Pemulihan pasca pemangkasan tunas air\",\"tree_identity_number\":\"02-02-01-BW-0001\",\"id\":\"01a2067e-2dd6-7953-9195-1431c5c8a768\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(34, NULL, 'created', 'tree_qr_codes', '01a2067e-2ddb-735c-bb84-47313c89c8d5', NULL, '{\"tree_id\":\"01a2067e-2dd6-7953-9195-1431c5c8a768\",\"public_token\":\"XBNg5wxlVVIoGh5MfAC4f72jQXkXONe9q6Qe7vrw\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/XBNg5wxlVVIoGh5MfAC4f72jQXkXONe9q6Qe7vrw\",\"generated_at\":\"2026-11-23 03:41:02\",\"is_active\":true,\"id\":\"01a2067e-2ddb-735c-bb84-47313c89c8d5\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:02'),
(35, NULL, 'created', 'users', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', NULL, '{\"email\":\"tenagakerja@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"name\":\"Budi Santoso (Tenaga Kerja)\",\"phone\":\"081234567814\",\"is_active\":true,\"id\":\"01a2067e-3378-70fd-bf55-be73e0a8e3e8\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:03'),
(36, NULL, 'created', 'block_farmers', '01a2067e-3381-7ca3-972c-3765ca7fefd8', NULL, '{\"block_id\":\"01a2067e-2d7a-703d-b624-aa21ca7c7eed\",\"farmer_id\":\"01a1f410-885f-7e6a-9bdd-0ad8dcb12dae\",\"assignment_date\":\"2026-05-23 00:00:00\",\"id\":\"01a2067e-3381-7ca3-972c-3765ca7fefd8\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:03'),
(37, NULL, 'created', 'garden_farmers', '01a2067e-338e-72d9-93bf-a95d08ad6e34', NULL, '{\"garden_id\":\"01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b\",\"farmer_id\":\"01a1f410-885f-7e6a-9bdd-0ad8dcb12dae\",\"assignment_date\":\"2026-05-23 00:00:00\",\"id\":\"01a2067e-338e-72d9-93bf-a95d08ad6e34\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:03'),
(38, NULL, 'created', 'garden_owners', '01a2067e-3399-7991-b0c2-670a395efab6', NULL, '{\"garden_id\":\"01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b\",\"owner_id\":\"01a1f410-8878-7672-aa02-650ee7de230d\",\"ownership_percentage\":100,\"start_date\":\"2021-11-23 00:00:00\",\"id\":\"01a2067e-3399-7991-b0c2-670a395efab6\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:03'),
(39, NULL, 'created', 'users', '01a2067e-339e-749b-89ae-850a51d40906', NULL, '{\"email\":\"desa@durianfarm.test\",\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"village_id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\",\"name\":\"Aparatur Pemerintah Desa Cikidang\",\"phone\":\"081234567806\",\"is_active\":true,\"id\":\"01a2067e-339e-749b-89ae-850a51d40906\"}', '127.0.0.1', 'Symfony', '2026-11-22 20:41:03'),
(40, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'deleted', 'villages', '01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', '{\"id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\",\"name\":\"Desa Cikidang\",\"village_code\":null,\"district\":\"Cikidang\",\"regency\":\"Sukabumi\",\"province\":\"Jawa Barat\",\"deleted_at\":\"2026-11-23T03:50:17.000000Z\",\"blocks_count\":1,\"gardens_count\":1}', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 20:50:17'),
(41, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'created', 'villages', '01a20695-0013-712b-82c0-e2c2f124724b', NULL, '{\"province\":\"Jawa Tengah\",\"regency\":\"Kabupaten Banyumas\",\"district\":\"Kedungbanteng\",\"name\":\"Baseh\",\"village_code\":\"01\",\"id\":\"01a20695-0013-712b-82c0-e2c2f124724b\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:05:57'),
(42, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'created', 'villages', '01a20695-5761-7558-aad7-cb67d7d24a1b', NULL, '{\"province\":\"Jawa Tengah\",\"regency\":\"Kabupaten Banyumas\",\"district\":\"Kedungbanteng\",\"name\":\"Baseh\",\"village_code\":\"01\",\"id\":\"01a20695-5761-7558-aad7-cb67d7d24a1b\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:06:20'),
(43, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'villages', '01a1f2e9-b9fd-78b0-91e3-81e35a978177', '{\"regency\":\"Banyumas\"}', '{\"regency\":\"Kabupaten Banyumas\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:10:36'),
(44, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'deleted', 'villages', '01a1f2e9-b9fd-78b0-91e3-81e35a978177', '{\"id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\",\"name\":\"Baseh\",\"village_code\":null,\"district\":\"Kedungbanteng\",\"regency\":\"Kabupaten Banyumas\",\"province\":\"Jawa Tengah\",\"deleted_at\":\"2026-11-23T04:10:46.000000Z\",\"blocks_count\":1,\"gardens_count\":1}', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:10:46'),
(45, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'blocks', '01a1f2ea-3636-72f5-a39b-dc16d7fa4131', '{\"village_id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\"}', '{\"village_id\":\"01a20695-0013-712b-82c0-e2c2f124724b\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:12:02'),
(46, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'villages', '01a20695-0013-712b-82c0-e2c2f124724b', '{\"name\":\"Baseh\",\"village_code\":\"01\"}', '{\"name\":\"Beji\",\"village_code\":\"02\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:12:30'),
(47, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'villages', '01a20695-0013-712b-82c0-e2c2f124724b', '{\"name\":\"Beji\",\"village_code\":\"02\"}', '{\"name\":\"Baseh\",\"village_code\":\"01\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:12:39'),
(48, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'villages', '01a1f2e9-b9fd-78b0-91e3-81e35a978177', '{\"deleted_at\":\"2026-11-23T04:10:46.000000Z\"}', '{\"deleted_at\":null}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:18:42'),
(49, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'villages', '01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', '{\"deleted_at\":\"2026-11-23T03:50:17.000000Z\"}', '{\"deleted_at\":null}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:18:43'),
(50, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'updated', 'blocks', '01a1f40f-2cab-7a6a-8d56-518496094995', '{\"deleted_at\":\"2026-11-23T03:38:13.000000Z\"}', '{\"deleted_at\":null}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:18:51'),
(51, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'created', 'villages', '01a206a3-994d-78c4-a288-468e3527c5c5', NULL, '{\"province\":\"Jawa Tengah\",\"regency\":\"Kabupaten Banyumas\",\"district\":\"Purwokerto Selatan\",\"name\":\"Teluk\",\"village_code\":\"07\",\"id\":\"01a206a3-994d-78c4-a288-468e3527c5c5\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:21:54'),
(52, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'updated', 'blocks', '01a1f40f-2cab-7a6a-8d56-518496094995', '{\"village_id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\"}', '{\"village_id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:25:32'),
(53, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'updated', 'gardens', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '{\"block_id\":\"01a1f2ea-3636-72f5-a39b-dc16d7fa4131\"}', '{\"block_id\":\"01a2067e-2d7a-703d-b624-aa21ca7c7eed\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:30:35'),
(54, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'updated', 'blocks', '01a1f40f-2cab-7a6a-8d56-518496094995', '{\"village_id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\"}', '{\"village_id\":\"01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:37:16'),
(55, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'created', 'blocks', '01a206b9-607e-7564-882e-7e426910d75e', NULL, '{\"village_id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\",\"name\":\"A14\",\"block_code\":\"01\",\"area_hectares\":100,\"description\":null,\"id\":\"01a206b9-607e-7564-882e-7e426910d75e\",\"approval_status\":\"approved\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 21:45:41'),
(56, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'created', 'villages', '01a206fa-5541-7f16-8e27-33ae9324333a', NULL, '{\"province\":\"Jawa Tengah\",\"regency\":\"Kabupaten Banyumas\",\"district\":\"Ajibarang\",\"name\":\"Ajibarang Kulon\",\"village_code\":\"14.01\",\"id\":\"01a206fa-5541-7f16-8e27-33ae9324333a\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 22:56:38'),
(57, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'deleted', 'villages', '01a206fa-5541-7f16-8e27-33ae9324333a', '{\"id\":\"01a206fa-5541-7f16-8e27-33ae9324333a\",\"name\":\"Ajibarang Kulon\",\"village_code\":\"14.01\",\"district\":\"Ajibarang\",\"regency\":\"Kabupaten Banyumas\",\"province\":\"Jawa Tengah\",\"deleted_at\":\"2026-11-23T05:56:56.000000Z\",\"blocks_count\":0,\"gardens_count\":0}', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 22:56:56'),
(58, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'created', 'garden_farmers', '01a206fb-698d-723d-a909-130770c02040', NULL, '{\"farmer_id\":\"01a1f410-885f-7e6a-9bdd-0ad8dcb12dae\",\"garden_id\":\"01a1f3f1-4b81-7bc2-9f63-60e07d0eb386\",\"id\":\"01a206fb-698d-723d-a909-130770c02040\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 22:57:49'),
(59, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'created', 'garden_farmers', '01a206fb-6995-7e6e-af56-f3221ace4984', NULL, '{\"farmer_id\":\"01a206ac-f83d-7b0e-b03a-1afab17a2224\",\"garden_id\":\"01a1f3f1-4b81-7bc2-9f63-60e07d0eb386\",\"id\":\"01a206fb-6995-7e6e-af56-f3221ace4984\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 22:57:49'),
(60, '01a1f410-8841-7e28-bddb-d6aab81353c0', 'created', 'garden_farmers', '01a206fb-8696-766e-ac10-ed102d3b354e', NULL, '{\"farmer_id\":\"01a206ac-f83d-7b0e-b03a-1afab17a2224\",\"garden_id\":\"01a1f40f-2cb6-799d-b541-145ed21e5e9a\",\"id\":\"01a206fb-8696-766e-ac10-ed102d3b354e\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/157.0.0.0 Safari/537.36', '2026-11-22 22:57:57'),
(61, NULL, 'created', 'users', '01a21275-c1f0-7f95-855e-cefb0c760c70', NULL, '{\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"village_id\":null,\"name\":\"Raihan Hidayat\",\"email\":\"raihanhidayat@test.com\",\"phone\":null,\"is_active\":true,\"id\":\"01a21275-c1f0-7f95-855e-cefb0c760c70\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:27:16'),
(62, NULL, 'created', 'blocks', '01a21275-c217-7370-89d0-c521e8fafb55', NULL, '{\"village_id\":\"01a1f2e9-b9fd-78b0-91e3-81e35a978177\",\"name\":\"Blok Cihuy Timur\",\"area_hectares\":null,\"description\":null,\"approval_status\":\"approved\",\"block_code\":\"23.01.02\",\"id\":\"01a21275-c217-7370-89d0-c521e8fafb55\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:27:17'),
(63, NULL, 'created', 'gardens', '01a21275-c220-7e97-8f0f-2add82d3ede8', NULL, '{\"block_id\":\"01a21275-c217-7370-89d0-c521e8fafb55\",\"name\":\"Kebun Raya Banyumas\",\"ownership_type\":\"individual\",\"area_hectares\":null,\"address\":null,\"description\":null,\"status\":\"active\",\"garden_code\":\"01\",\"id\":\"01a21275-c220-7e97-8f0f-2add82d3ede8\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:27:17'),
(64, NULL, 'created', 'garden_owners', '01a21275-c225-71f3-925f-4fa9c0a80692', NULL, '{\"garden_id\":\"01a21275-c220-7e97-8f0f-2add82d3ede8\",\"owner_id\":\"01a21275-c206-7824-ad23-963b7b3f0303\",\"ownership_percentage\":100,\"start_date\":\"2026-11-25 00:00:00\",\"end_date\":null,\"id\":\"01a21275-c225-71f3-925f-4fa9c0a80692\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:27:17'),
(65, NULL, 'created', 'users', '01a2127e-8d09-7cf9-97bb-a33d37725dd7', NULL, '{\"organization_id\":\"01a1ed5a-067e-7f6c-b894-6d2f44c06a7e\",\"village_id\":null,\"name\":\"Raihan Ahmad Rahmadhani\",\"email\":\"test123@gmail.com\",\"phone\":null,\"is_active\":true,\"id\":\"01a2127e-8d09-7cf9-97bb-a33d37725dd7\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:36:53'),
(66, NULL, 'created', 'gardens', '01a2127e-8d1d-77c6-a204-1f3020c74682', NULL, '{\"block_id\":\"01a21275-c217-7370-89d0-c521e8fafb55\",\"name\":\"anjay mabar\",\"ownership_type\":\"individual\",\"area_hectares\":null,\"address\":null,\"description\":null,\"status\":\"active\",\"garden_code\":\"02\",\"id\":\"01a2127e-8d1d-77c6-a204-1f3020c74682\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:36:53'),
(67, NULL, 'created', 'garden_owners', '01a2127e-8d22-7981-98e2-a40c8012ba1d', NULL, '{\"garden_id\":\"01a2127e-8d1d-77c6-a204-1f3020c74682\",\"owner_id\":\"01a2127e-8d13-71ce-a0ff-6189a5f2bde5\",\"ownership_percentage\":100,\"start_date\":\"2026-11-25 00:00:00\",\"end_date\":null,\"id\":\"01a2127e-8d22-7981-98e2-a40c8012ba1d\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 04:36:53'),
(68, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'updated', 'gardens', '01a2127e-8d1d-77c6-a204-1f3020c74682', '{\"area_hectares\":null,\"address\":null,\"description\":null}', '{\"area_hectares\":50,\"address\":\"Kedungbanteng\",\"description\":\"ANjay\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 05:18:53'),
(69, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'updated', 'tree_qr_codes', '01a1f410-82a3-7b12-843d-4a79be2a2992', '{\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/rPrbHx4sh3jT6EfA9NETXKTYLZqeFh5vw4TBCWax\",\"public_token\":\"rPrbHx4sh3jT6EfA9NETXKTYLZqeFh5vw4TBCWax\",\"generated_at\":\"2026-11-19T13:48:05.000000Z\"}', '{\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/Jh9XsPiNIV61zbBtjy5ady9beupgrD6C7jZh6fg0\",\"public_token\":\"Jh9XsPiNIV61zbBtjy5ady9beupgrD6C7jZh6fg0\",\"generated_at\":\"2026-11-26 05:36:23\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-25 22:36:23'),
(70, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'created', 'garden_owners', '01a216f8-3206-7cc4-a9f0-1ef7c26a528d', NULL, '{\"garden_id\":\"01a1f3f1-4b81-7bc2-9f63-60e07d0eb386\",\"owner_id\":\"01a1f410-8878-7672-aa02-650ee7de230d\",\"ownership_percentage\":null,\"start_date\":\"2026-11-26 00:00:00\",\"end_date\":null,\"id\":\"01a216f8-3206-7cc4-a9f0-1ef7c26a528d\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-26 01:28:14'),
(71, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'created', 'villages', '01a21ad9-c86a-710e-b511-227f8c0c7f87', NULL, '{\"name\":\"Baseeh\",\"district\":\"Kedungbanteng\",\"regency\":\"Kebumen\",\"province\":\"Jawa Tengah\",\"village_code\":\"23.15\",\"id\":\"01a21ad9-c86a-710e-b511-227f8c0c7f87\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-26 19:33:29'),
(72, '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'created', 'blocks', '01a21ada-51c0-7d0e-a980-065420c0e625', NULL, '{\"village_id\":\"01a21ad9-c86a-710e-b511-227f8c0c7f87\",\"name\":\"A17 pro\",\"area_hectares\":12,\"approval_status\":\"approved\",\"block_code\":\"23.15.01\",\"id\":\"01a21ada-51c0-7d0e-a980-065420c0e625\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-26 19:34:05'),
(73, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'created', 'tree_qr_codes', '01a21c62-ad38-7e83-81fa-77621a4af69e', NULL, '{\"tree_id\":\"01a20679-7f19-7f60-979f-41a4397fb69c\",\"public_token\":\"nQvTzXVTAIvRSqBSl51MBjoT2khwPBSyatk8bwk6\",\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/nQvTzXVTAIvRSqBSl51MBjoT2khwPBSyatk8bwk6\",\"generated_at\":\"2026-11-27 09:42:38\",\"is_active\":true,\"id\":\"01a21c62-ad38-7e83-81fa-77621a4af69e\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-27 02:42:38'),
(74, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'qr_batch_ensured', 'tree_qr_codes', 'batch', NULL, '{\"mode\":\"ensure\",\"total_processed\":9,\"created\":1,\"regenerated\":0,\"existing\":8,\"failed\":0}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-27 02:42:38'),
(75, '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'updated', 'tree_qr_codes', '01a21c62-ad38-7e83-81fa-77621a4af69e', '{\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/nQvTzXVTAIvRSqBSl51MBjoT2khwPBSyatk8bwk6\",\"public_token\":\"nQvTzXVTAIvRSqBSl51MBjoT2khwPBSyatk8bwk6\",\"generated_at\":\"2026-11-27T09:42:38.000000Z\"}', '{\"qr_code\":\"http:\\/\\/localhost:8000\\/t\\/3zVJ5thePIFdF74Er1BaexxUCh7O1QaYIqoDkYfa\",\"public_token\":\"3zVJ5thePIFdF74Er1BaexxUCh7O1QaYIqoDkYfa\",\"generated_at\":\"2026-11-27 09:43:07\"}', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', '2026-11-27 02:43:07'),
(76, '01a1f410-884b-70e1-a1fd-905b0b92200a', 'created', 'gardens', '01a21d5a-6841-7d9d-b72e-0ee6d00602ff', NULL, '{\"block_id\":\"01a21ada-51c0-7d0e-a980-065420c0e625\",\"name\":\"Kebon Slawi\",\"area_hectares\":1,\"address\":\"asccac\",\"latitude\":null,\"longitude\":null,\"garden_code\":\"01\",\"status\":\"active\",\"id\":\"01a21d5a-6841-7d9d-b72e-0ee6d00602ff\"}', '192.168.18.17', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3.1 Safari/605.1.15', '2026-11-27 07:13:13'),
(77, '01a1f410-884b-70e1-a1fd-905b0b92200a', 'created', 'gardens', '01a21d5b-5b97-74f1-82fd-e41840552bb5', NULL, '{\"block_id\":\"01a21ada-51c0-7d0e-a980-065420c0e625\",\"name\":\"slawi\",\"area_hectares\":1,\"address\":\"1\",\"latitude\":null,\"longitude\":null,\"garden_code\":\"02\",\"status\":\"active\",\"id\":\"01a21d5b-5b97-74f1-82fd-e41840552bb5\"}', '192.168.18.17', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3.1 Safari/605.1.15', '2026-11-27 07:14:16'),
(78, '01a1f410-886f-7fef-abef-28b68b425637', 'created', 'gardens', '01a21d61-2220-75a9-ae8c-ccce33a0b1dd', NULL, '{\"block_id\":\"01a21ada-51c0-7d0e-a980-065420c0e625\",\"name\":\"Slawi  2\",\"area_hectares\":1,\"address\":\"da\",\"latitude\":null,\"longitude\":null,\"garden_code\":\"03\",\"status\":\"active\",\"id\":\"01a21d61-2220-75a9-ae8c-ccce33a0b1dd\"}', '192.168.18.17', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3.1 Safari/605.1.15', '2026-11-27 07:20:34'),
(79, '01a1f410-886f-7fef-abef-28b68b425637', 'created', 'garden_owners', '01a21d61-2225-7087-b16b-11a6d3309d5f', NULL, '{\"garden_id\":\"01a21d61-2220-75a9-ae8c-ccce33a0b1dd\",\"owner_id\":\"01a1f410-8878-7672-aa02-650ee7de230d\",\"ownership_percentage\":100,\"start_date\":\"2026-11-27 00:00:00\",\"end_date\":null,\"id\":\"01a21d61-2225-7087-b16b-11a6d3309d5f\"}', '192.168.18.17', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.3.1 Safari/605.1.15', '2026-11-27 07:20:34');

-- --------------------------------------------------------

--
-- Table structure for table `blocks`
--

CREATE TABLE `blocks` (
  `id` char(36) NOT NULL,
  `village_id` char(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `block_code` varchar(10) DEFAULT NULL,
  `area_hectares` decimal(12,4) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `approval_status` varchar(30) NOT NULL DEFAULT 'approved',
  `requested_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `blocks`
--

INSERT INTO `blocks` (`id`, `village_id`, `name`, `block_code`, `area_hectares`, `description`, `approval_status`, `requested_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f2ea-3636-72f5-a39b-dc16d7fa4131', '01a20695-0013-712b-82c0-e2c2f124724b', 'A15', '23.01.01', 1000.0000, 'anjay mabarrrrr', 'approved', NULL, '2026-11-19 01:26:38', '2026-11-22 22:47:09', NULL),
('01a1f40f-2cab-7a6a-8d56-518496094995', '01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', 'Blok A - Harapan', '00.02.01', 12.5000, 'Blok varietas unggulan ekspor', 'approved', NULL, '2026-11-19 06:46:37', '2026-11-22 22:47:09', NULL),
('01a2067e-2d7a-703d-b624-aa21ca7c7eed', '01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', 'Blok A - Harapan', '00.02.02', 12.5000, 'Blok varietas unggulan ekspor', 'approved', NULL, '2026-11-22 20:41:02', '2026-11-22 22:47:09', NULL),
('01a206b9-607e-7564-882e-7e426910d75e', '01a1f2e9-b9fd-78b0-91e3-81e35a978177', 'A14', '23.01.01', 100.0000, NULL, 'approved', NULL, '2026-11-22 21:45:41', '2026-11-22 22:47:09', NULL),
('01a21275-c217-7370-89d0-c521e8fafb55', '01a1f2e9-b9fd-78b0-91e3-81e35a978177', 'Blok Cihuy Timur', '23.01.02', NULL, NULL, 'approved', NULL, '2026-11-25 04:27:17', '2026-11-25 04:27:17', NULL),
('01a21ada-51c0-7d0e-a980-065420c0e625', '01a21ad9-c86a-710e-b511-227f8c0c7f87', 'A17 pro', '23.15.01', 12.0000, NULL, 'approved', NULL, '2026-11-26 19:34:05', '2026-11-26 19:34:05', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `block_farmers`
--

CREATE TABLE `block_farmers` (
  `id` char(36) NOT NULL,
  `block_id` char(36) NOT NULL,
  `farmer_id` char(36) NOT NULL,
  `assignment_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `block_farmers`
--

INSERT INTO `block_farmers` (`id`, `block_id`, `farmer_id`, `assignment_date`, `end_date`, `created_at`, `updated_at`) VALUES
('01a1f410-8865-77ef-87ba-a4e6f3f5a255', '01a1f40f-2cab-7a6a-8d56-518496094995', '01a1f410-885f-7e6a-9bdd-0ad8dcb12dae', '2026-05-19', NULL, '2026-11-19 06:48:06', '2026-11-19 06:48:06'),
('01a2067e-3381-7ca3-972c-3765ca7fefd8', '01a2067e-2d7a-703d-b624-aa21ca7c7eed', '01a1f410-885f-7e6a-9bdd-0ad8dcb12dae', '2026-05-23', NULL, '2026-11-22 20:41:03', '2026-11-22 20:41:03');

-- --------------------------------------------------------

--
-- Table structure for table `cache`
--

CREATE TABLE `cache` (
  `key` varchar(255) NOT NULL,
  `value` mediumtext NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `cache_locks`
--

CREATE TABLE `cache_locks` (
  `key` varchar(255) NOT NULL,
  `owner` varchar(255) NOT NULL,
  `expiration` bigint(20) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `durian_varieties`
--

CREATE TABLE `durian_varieties` (
  `id` char(36) NOT NULL,
  `code` varchar(50) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `origin` varchar(150) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `characteristics` text DEFAULT NULL,
  `photo_path` varchar(500) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `durian_varieties`
--

INSERT INTO `durian_varieties` (`id`, `code`, `name`, `origin`, `description`, `characteristics`, `photo_path`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f3f3-5419-7f12-866d-e5a0d03805df', 'BW', 'bawor', 'Banyumas, Indonesia', 'Durian lokal unggul adaptif berkaki ganda dengan produktivitas tinggi.', 'Daging oranye tebal, rasa legit manis pahit, bobot buah besar.', NULL, 1, '2026-11-19 06:16:12', '2026-11-19 06:48:05', NULL),
('01a1f40f-2cbc-7d37-8302-d0b0f5e12c57', 'MK', 'Musang King', 'Malaysia', 'Durian primadona dengan rasa creamy manis dan sentuhan pahit lembut.', 'Daging tebal berwarna kuning kunyit cerah, biji kempis, aroma semerbak.', NULL, 1, '2026-11-19 06:46:37', '2026-11-19 06:46:37', NULL),
('01a1f40f-2cc0-7164-a042-b2d8e84b4ef2', 'DH', 'Duri Hitam (Ochee)', 'Malaysia', 'Durian eksklusif dengan tekstur lembut halus bagaikan mentega.', 'Daging tebal oranye kemerahan, aroma harum kuat, manis legit gurih.', NULL, 1, '2026-11-19 06:46:37', '2026-11-19 06:46:37', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` varchar(255) NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `farmers`
--

CREATE TABLE `farmers` (
  `id` char(36) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `farmers`
--

INSERT INTO `farmers` (`id`, `user_id`, `name`, `phone`, `address`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f410-885f-7e6a-9bdd-0ad8dcb12dae', '01a1f410-8852-74f1-aaaa-7c50ea43a39c', 'Suryono', '081234567804', 'Kp. Durian Harapan RT 02 / RW 04, Cikidang', '2026-11-19 06:48:06', '2026-11-19 06:48:06', NULL),
('01a206ac-f83d-7b0e-b03a-1afab17a2224', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'Budi Santoso (Tenaga Kerja)', '081234567814', NULL, '2026-11-22 21:32:08', '2026-11-22 21:32:08', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `fertilization_items`
--

CREATE TABLE `fertilization_items` (
  `id` char(36) NOT NULL,
  `fertilization_record_id` char(36) NOT NULL,
  `product_id` char(36) NOT NULL,
  `quantity` decimal(12,3) DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `fertilization_items`
--

INSERT INTO `fertilization_items` (`id`, `fertilization_record_id`, `product_id`, `quantity`, `unit`, `notes`, `created_at`, `deleted_at`) VALUES
('01a21a29-74f5-72a7-8ccf-10e8b47126bf', '87ce448f-1a5a-4a3c-999b-d7e3b78c1fa1', '01a1f410-82af-7235-b3ea-f597415ebe4f', 1.000, 'kg', NULL, '2026-11-26 16:20:54', NULL),
('01a21a29-750d-7a41-993c-39850d23ac42', 'c085e932-7d6d-4c46-9e4f-6c87c21e80cf', '01a1f410-82b5-7195-9d6b-7dfc8d5fbb98', 1.000, 'gram', NULL, '2026-11-26 16:20:54', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `fertilization_records`
--

CREATE TABLE `fertilization_records` (
  `id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `activity_date` datetime NOT NULL,
  `method` enum('tabur','kocor','semprot_daun','lainnya') NOT NULL DEFAULT 'tabur',
  `dosage_notes` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `fertilization_records`
--

INSERT INTO `fertilization_records` (`id`, `tree_id`, `activity_date`, `method`, `dosage_notes`, `notes`, `recorded_by`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a20744-3a2a-7c20-af1f-65b9170bd95a', '01a1f410-829f-7620-97c2-5e52fdba25b9', '2026-11-23 07:16:59', 'tabur', 'setengah botol', NULL, NULL, '2026-11-23 00:17:21', '2026-11-23 00:17:21', NULL),
('87ce448f-1a5a-4a3c-999b-d7e3b78c1fa1', '01a20679-7f19-7f60-979f-41a4397fb69c', '2026-11-27 06:20:04', 'kocor', NULL, 'ada perkembangan untuck sehat', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', '2026-11-26 16:20:54', '2026-11-26 16:20:54', NULL),
('c085e932-7d6d-4c46-9e4f-6c87c21e80cf', '01a1f3f5-2db1-7ca3-97d0-f285f7352cdf', '2026-11-27 06:20:26', 'tabur', NULL, NULL, '01a2067e-3378-70fd-bf55-be73e0a8e3e8', '2026-11-26 16:20:54', '2026-11-26 16:20:54', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `flowering_records`
--

CREATE TABLE `flowering_records` (
  `id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `flowering_date` date NOT NULL,
  `flowering_status` enum('mulai','berbunga','selesai') NOT NULL DEFAULT 'mulai',
  `flower_count` int(10) UNSIGNED DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `fruit_development_records`
--

CREATE TABLE `fruit_development_records` (
  `id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `observation_date` date NOT NULL,
  `fruit_count` int(10) UNSIGNED DEFAULT NULL,
  `development_stage` enum('pentil','pembesaran','pematangan','siap_panen','lainnya') DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `gardens`
--

CREATE TABLE `gardens` (
  `id` char(36) NOT NULL,
  `block_id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `ownership_type` varchar(30) NOT NULL DEFAULT 'individual',
  `garden_code` varchar(20) DEFAULT NULL,
  `area_hectares` decimal(12,4) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'active',
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `gardens`
--

INSERT INTO `gardens` (`id`, `block_id`, `name`, `ownership_type`, `garden_code`, `area_hectares`, `address`, `latitude`, `longitude`, `description`, `status`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '01a2067e-2d7a-703d-b624-aa21ca7c7eed', 'slawi', 'individual', '01', 120.0000, 'G6RX+M77 Teluk, Banyumas Regency, Central Java', 1.0000000, 1.0000000, NULL, 'active', '2026-11-19 06:13:59', '2026-11-22 22:47:09', NULL),
('01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f40f-2cab-7a6a-8d56-518496094995', 'Kebun Durian Bukit Makmur', 'individual', '01', 5.5000, 'Lereng Bukit Makmur Kav. 1-10, Cikidang', -6.9123450, 106.8234560, 'Kebun percontohan durian premium dengan sistem irigasi tetes', 'active', '2026-11-19 06:46:37', '2026-11-22 22:47:09', NULL),
('01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', '01a2067e-2d7a-703d-b624-aa21ca7c7eed', 'Kebun Durian Bukit Makmur', 'individual', '02', 5.5000, 'Lereng Bukit Makmur Kav. 1-10, Cikidang', -6.9123450, 106.8234560, 'Kebun percontohan durian premium dengan sistem irigasi tetes', 'active', '2026-11-22 20:41:02', '2026-11-22 22:47:09', NULL),
('01a21275-c220-7e97-8f0f-2add82d3ede8', '01a21275-c217-7370-89d0-c521e8fafb55', 'Kebun Raya Banyumas', 'individual', '01', NULL, NULL, NULL, NULL, NULL, 'active', '2026-11-25 04:27:17', '2026-11-25 04:27:17', NULL),
('01a2127e-8d1d-77c6-a204-1f3020c74682', '01a21275-c217-7370-89d0-c521e8fafb55', 'anjay mabar', 'individual', '02', 50.0000, 'Kedungbanteng', NULL, NULL, 'ANjay', 'active', '2026-11-25 04:36:53', '2026-11-25 05:18:53', NULL),
('01a21d5a-6841-7d9d-b72e-0ee6d00602ff', '01a21ada-51c0-7d0e-a980-065420c0e625', 'Kebon Slawi', 'individual', '01', 1.0000, 'asccac', NULL, NULL, NULL, 'active', '2026-11-27 07:13:13', '2026-11-27 07:13:13', NULL),
('01a21d5b-5b97-74f1-82fd-e41840552bb5', '01a21ada-51c0-7d0e-a980-065420c0e625', 'slawi', 'individual', '02', 1.0000, '1', NULL, NULL, NULL, 'active', '2026-11-27 07:14:16', '2026-11-27 07:14:16', NULL),
('01a21d61-2220-75a9-ae8c-ccce33a0b1dd', '01a21ada-51c0-7d0e-a980-065420c0e625', 'Slawi  2', 'individual', '03', 1.0000, 'da', NULL, NULL, NULL, 'active', '2026-11-27 07:20:34', '2026-11-27 07:20:34', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `garden_farmers`
--

CREATE TABLE `garden_farmers` (
  `id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `farmer_id` char(36) NOT NULL,
  `assignment_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `garden_farmers`
--

INSERT INTO `garden_farmers` (`id`, `garden_id`, `farmer_id`, `assignment_date`, `end_date`, `created_at`, `updated_at`) VALUES
('01a1f410-886c-7041-8145-8460f909ba39', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f410-885f-7e6a-9bdd-0ad8dcb12dae', '2026-05-19', NULL, '2026-11-19 06:48:06', '2026-11-19 06:48:06'),
('01a2067e-338e-72d9-93bf-a95d08ad6e34', '01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', '01a1f410-885f-7e6a-9bdd-0ad8dcb12dae', '2026-05-23', NULL, '2026-11-22 20:41:03', '2026-11-22 20:41:03'),
('01a206fb-698d-723d-a909-130770c02040', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '01a1f410-885f-7e6a-9bdd-0ad8dcb12dae', NULL, NULL, '2026-11-22 22:57:49', '2026-11-22 22:57:49'),
('01a206fb-6995-7e6e-af56-f3221ace4984', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '01a206ac-f83d-7b0e-b03a-1afab17a2224', NULL, NULL, '2026-11-22 22:57:49', '2026-11-22 22:57:49'),
('01a206fb-8696-766e-ac10-ed102d3b354e', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a206ac-f83d-7b0e-b03a-1afab17a2224', NULL, NULL, '2026-11-22 22:57:57', '2026-11-22 22:57:57');

-- --------------------------------------------------------

--
-- Table structure for table `garden_owners`
--

CREATE TABLE `garden_owners` (
  `id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `owner_id` char(36) NOT NULL,
  `ownership_percentage` decimal(5,2) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `garden_owners`
--

INSERT INTO `garden_owners` (`id`, `garden_id`, `owner_id`, `ownership_percentage`, `start_date`, `end_date`, `created_at`, `updated_at`) VALUES
('01a1f410-887d-7072-8ee4-ed5949d6f8f7', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f410-8878-7672-aa02-650ee7de230d', 100.00, '2021-11-19', NULL, '2026-11-19 06:48:06', '2026-11-19 06:48:06'),
('01a2067e-3399-7991-b0c2-670a395efab6', '01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', '01a1f410-8878-7672-aa02-650ee7de230d', 100.00, '2021-11-23', NULL, '2026-11-22 20:41:03', '2026-11-22 20:41:03'),
('01a21275-c225-71f3-925f-4fa9c0a80692', '01a21275-c220-7e97-8f0f-2add82d3ede8', '01a21275-c206-7824-ad23-963b7b3f0303', 100.00, '2026-11-25', NULL, '2026-11-25 04:27:17', '2026-11-25 04:27:17'),
('01a2127e-8d22-7981-98e2-a40c8012ba1d', '01a2127e-8d1d-77c6-a204-1f3020c74682', '01a2127e-8d13-71ce-a0ff-6189a5f2bde5', 100.00, '2026-11-25', NULL, '2026-11-25 04:36:53', '2026-11-25 04:36:53'),
('01a216f8-3206-7cc4-a9f0-1ef7c26a528d', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '01a1f410-8878-7672-aa02-650ee7de230d', NULL, '2026-11-26', NULL, '2026-11-26 01:28:14', '2026-11-26 01:28:14'),
('01a21d61-2225-7087-b16b-11a6d3309d5f', '01a21d61-2220-75a9-ae8c-ccce33a0b1dd', '01a1f410-8878-7672-aa02-650ee7de230d', 100.00, '2026-11-27', NULL, '2026-11-27 07:20:34', '2026-11-27 07:20:34');

-- --------------------------------------------------------

--
-- Table structure for table `harvest_details`
--

CREATE TABLE `harvest_details` (
  `id` char(36) NOT NULL,
  `harvest_record_id` char(36) NOT NULL,
  `fruit_grade` varchar(50) DEFAULT NULL,
  `fruit_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `weight_kg` decimal(12,3) NOT NULL DEFAULT 0.000,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `harvest_records`
--

CREATE TABLE `harvest_records` (
  `id` char(36) NOT NULL,
  `session_id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `fruit_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `total_weight_kg` decimal(12,3) NOT NULL DEFAULT 0.000,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `harvest_seasons`
--

CREATE TABLE `harvest_seasons` (
  `id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `start_date` date NOT NULL,
  `end_date` date DEFAULT NULL,
  `status` enum('planned','active','completed') NOT NULL DEFAULT 'active',
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `harvest_sessions`
--

CREATE TABLE `harvest_sessions` (
  `id` char(36) NOT NULL,
  `season_id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `harvest_date` datetime NOT NULL,
  `session_name` varchar(150) DEFAULT NULL,
  `weather_condition` varchar(100) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `iot_devices`
--

CREATE TABLE `iot_devices` (
  `id` char(36) NOT NULL,
  `monitoring_area_id` char(36) NOT NULL,
  `device_code` varchar(100) NOT NULL,
  `device_name` varchar(150) NOT NULL,
  `device_type` varchar(100) NOT NULL,
  `manufacturer` varchar(100) DEFAULT NULL,
  `installation_date` date DEFAULT NULL,
  `last_seen_at` datetime DEFAULT NULL,
  `status` enum('active','inactive','maintenance','offline') NOT NULL DEFAULT 'active',
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `iot_telemetry`
--

CREATE TABLE `iot_telemetry` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `device_id` char(36) NOT NULL,
  `recorded_at` datetime NOT NULL,
  `temperature_c` decimal(6,2) DEFAULT NULL,
  `humidity_percent` decimal(6,2) DEFAULT NULL,
  `soil_moisture_percent` decimal(6,2) DEFAULT NULL,
  `rainfall_mm` decimal(10,2) DEFAULT NULL,
  `battery_percent` decimal(6,2) DEFAULT NULL,
  `additional_data` longtext DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `queue` varchar(255) NOT NULL,
  `payload` longtext NOT NULL,
  `attempts` smallint(5) UNSIGNED NOT NULL,
  `reserved_at` int(10) UNSIGNED DEFAULT NULL,
  `available_at` int(10) UNSIGNED NOT NULL,
  `created_at` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `job_batches`
--

CREATE TABLE `job_batches` (
  `id` varchar(255) NOT NULL,
  `name` varchar(255) NOT NULL,
  `total_jobs` int(11) NOT NULL,
  `pending_jobs` int(11) NOT NULL,
  `failed_jobs` int(11) NOT NULL,
  `failed_job_ids` longtext NOT NULL,
  `options` mediumtext DEFAULT NULL,
  `cancelled_at` int(11) DEFAULT NULL,
  `created_at` int(11) NOT NULL,
  `finished_at` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '0001_01_01_000000_create_users_table', 1),
(2, '0001_01_01_000001_create_cache_table', 1),
(3, '0001_01_01_000002_create_jobs_table', 1),
(4, '2026_11_18_050001_create_organizations_table', 1),
(5, '2026_11_18_050002_create_roles_table', 1),
(6, '2026_11_18_050003_create_permissions_table', 1),
(7, '2026_11_18_050004_create_users_table', 1),
(8, '2026_11_18_050005_create_user_roles_table', 1),
(9, '2026_11_18_050006_create_role_permissions_table', 1),
(10, '2026_11_18_050007_create_owners_table', 1),
(11, '2026_11_18_050008_create_farmers_table', 1),
(12, '2026_11_18_050009_create_villages_table', 1),
(13, '2026_11_18_050010_create_blocks_table', 1),
(14, '2026_11_18_050011_create_gardens_table', 1),
(15, '2026_11_18_050012_create_garden_owners_table', 1),
(16, '2026_11_18_050013_create_garden_farmers_table', 1),
(17, '2026_11_18_050014_create_block_farmers_table', 1),
(18, '2026_11_18_050015_create_durian_varieties_table', 1),
(19, '2026_11_18_050016_create_trees_table', 1),
(20, '2026_11_18_050017_create_tree_measurements_table', 1),
(21, '2026_11_18_050018_create_product_categories_table', 1),
(22, '2026_11_18_050019_create_agricultural_products_table', 1),
(23, '2026_11_18_050020_create_fertilization_records_table', 1),
(24, '2026_11_18_050021_create_fertilization_items_table', 1),
(25, '2026_11_18_050022_create_spraying_records_table', 1),
(26, '2026_11_18_050023_create_spraying_items_table', 1),
(27, '2026_11_18_050024_create_flowering_records_table', 1),
(28, '2026_11_18_050025_create_fruit_development_records_table', 1),
(29, '2026_11_18_050026_create_harvest_seasons_table', 1),
(30, '2026_11_18_050027_create_harvest_sessions_table', 1),
(31, '2026_11_18_050028_create_harvest_records_table', 1),
(32, '2026_11_18_050029_create_harvest_details_table', 1),
(33, '2026_11_18_050030_create_monitoring_areas_table', 1),
(34, '2026_11_18_050031_create_weather_records_table', 1),
(35, '2026_11_18_050032_create_iot_devices_table', 1),
(36, '2026_11_18_050033_create_iot_telemetry_table', 1),
(37, '2026_11_18_050034_create_tree_qr_codes_table', 1),
(38, '2026_11_18_050035_create_activity_photos_table', 1),
(39, '2026_11_18_050036_create_audit_logs_table', 1),
(40, '2026_11_18_050037_create_sync_logs_table', 1),
(41, '2026_11_18_062403_create_personal_access_tokens_table', 2),
(42, '2026_11_18_143501_add_catalog_fields_to_durian_varieties_table', 3),
(43, '2026_11_18_143502_extend_status_enum_on_trees_table', 3),
(44, '2026_11_18_143503_add_public_fields_to_tree_qr_codes_table', 3),
(45, '2026_11_18_154925_add_is_active_to_product_tables', 3),
(46, '2026_11_20_050001_add_performance_composite_indexes', 4),
(47, '2026_11_20_050002_add_metadata_and_thumbnail_to_activity_photos', 4),
(48, '2026_11_22_000001_add_soft_deletes_to_tables', 4),
(49, '2026_11_22_000002_add_columns_for_roles_blocks_gardens_trees', 4),
(50, '2026_11_23_051732_add_ownership_type_to_gardens_table', 5),
(51, '2026_11_27_000001_remove_legacy_roles', 6);

-- --------------------------------------------------------

--
-- Table structure for table `monitoring_areas`
--

CREATE TABLE `monitoring_areas` (
  `id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `area_hectares` decimal(12,4) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `organizations`
--

CREATE TABLE `organizations` (
  `id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `organizations`
--

INSERT INTO `organizations` (`id`, `name`, `description`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', 'PT Perkebunan Durian Nusantara', 'Kantor Pusat Pengelola Perkebunan Durian', '2026-11-17 23:31:02', '2026-11-17 23:31:02', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `owners`
--

CREATE TABLE `owners` (
  `id` char(36) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `owner_type` enum('individual','organization') NOT NULL DEFAULT 'individual',
  `name` varchar(150) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `owners`
--

INSERT INTO `owners` (`id`, `user_id`, `owner_type`, `name`, `phone`, `address`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f410-8878-7672-aa02-650ee7de230d', '01a1f410-886f-7fef-abef-28b68b425637', 'individual', 'H. Rahmat Hidayat', '081234567805', 'Jl. Kebun Raya No. 45, Sukabumi', '2026-11-19 06:48:06', '2026-11-22 20:41:03', NULL),
('01a21275-c206-7824-ad23-963b7b3f0303', '01a21275-c1f0-7f95-855e-cefb0c760c70', 'individual', 'Raihan Hidayat', NULL, NULL, '2026-11-25 04:27:16', '2026-11-25 04:27:16', NULL),
('01a2127e-8d13-71ce-a0ff-6189a5f2bde5', '01a2127e-8d09-7cf9-97bb-a33d37725dd7', 'individual', 'Raihan Ahmad Rahmadhani', NULL, NULL, '2026-11-25 04:36:53', '2026-11-25 04:36:53', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
('01a1ed5a-05c8-7a45-866c-12af9e6684a0', 'users.manage', 'Mengelola akun pengguna', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05db-70d0-b512-e2ffb37bcdee', 'users.view', 'Melihat daftar pengguna', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05df-7fc6-b454-bb967f1cb25d', 'roles.manage', 'Mengelola role dan permission', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05e3-7272-a8b0-9de7806ce452', 'roles.view', 'Melihat role dan permission', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05e5-7024-a8b8-c7f234af7000', 'organizations.manage', 'Mengelola data organisasi', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05e7-7c04-a2c3-9dacd2b1bc1e', 'organizations.view', 'Melihat data organisasi', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05ea-71c2-83bc-fb819d9d2555', 'territory.manage', 'Mengelola wilayah, blok, dan kebun', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05ec-70d0-8908-7e281ed6d0fc', 'territory.view', 'Melihat data wilayah, blok, dan kebun', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05ee-72d9-98bd-42e623b3abad', 'ownership.manage', 'Mengelola kepemilikan dan penugasan', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05f1-74b4-b4d5-e68d9db251fb', 'ownership.view', 'Melihat kepemilikan dan penugasan', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05f3-78b0-8320-7beac0cfb28b', 'trees.manage', 'Mengelola data pohon dan varietas', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05f5-7985-a231-b1f3ee67e302', 'trees.view', 'Melihat data pohon dan riwayat', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05f9-7683-bbfa-04deabb4c7d6', 'trees.measure', 'Mencatat pengukuran pohon', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-05fb-7368-857a-00f3b6eaaa30', 'activities.record', 'Mencatat aktivitas pemupukan, penyemprotan, pembungaan, buah', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0604-7337-bd61-02c77f69d835', 'activities.view', 'Melihat riwayat aktivitas perkebunan', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0607-709f-8ea2-51432765e5b9', 'harvest.manage', 'Mengelola musim dan sesi panen', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-060a-7374-9d0c-dd0de0b6bc74', 'harvest.record', 'Mencatat hasil panen per pohon', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-060c-73c2-95b0-5ab8d3f0ad64', 'harvest.view', 'Melihat data dan laporan panen', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-060e-766a-a985-414bfb453bff', 'products.manage', 'Mengelola master produk pertanian', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0612-7a83-90f5-1f0370dfd7ff', 'products.view', 'Melihat master produk pertanian', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0614-7d2b-a616-4d5bb6f83143', 'reports.view', 'Melihat laporan perkebunan', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0618-797c-81de-820ffc2f1f0e', 'reports.export', 'Mengekspor laporan perkebunan', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-061d-7a72-a667-e06fa66cbbf8', 'audit.view', 'Melihat riwayat audit log', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0620-73be-a20a-f372455f6a10', 'sync.access', 'Mengakses API sinkronisasi data mobile', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a21750-7e7b-7076-8660-9a4989b8d9fb', 'gardens.manage', 'Mengelola data kebun dan penugasan tenaga kerja kebun', '2026-11-26 03:04:40', '2026-11-26 03:04:40'),
('01a21750-7e8d-7c56-92ba-f4c16ae7887c', 'blocks.request', 'Mengajukan penambahan atau penghapusan blok oleh pemerintah desa', '2026-11-26 03:04:40', '2026-11-26 03:04:40'),
('01a21750-7e90-7fe7-a361-22bc06cfaa86', 'varieties.manage', 'Mengelola master varietas durian', '2026-11-26 03:04:40', '2026-11-26 03:04:40');

-- --------------------------------------------------------

--
-- Table structure for table `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` char(36) NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(2, 'App\\Models\\User', '01a1f410-8852-74f1-aaaa-7c50ea43a39c', 'flutter-mobile', 'b5809962600775a5e108780c5f08196c01bb30f153ae9eafb0e064997a459c9e', '[\"*\"]', '2026-11-19 06:59:52', NULL, '2026-11-19 06:58:57', '2026-11-19 06:59:52'),
(4, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '126bafe014fbc3deb45faf9a7d0b73d769ce517dcd6ea254960d3bbb18cd99a8', '[\"*\"]', '2026-11-24 20:57:35', '2026-12-24 20:57:35', '2026-11-24 20:57:35', '2026-11-24 20:57:35'),
(6, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '501c11748643d2b83fb5e2a9e66b8ba0a4343665cae141df6cc5451347fa0f15', '[\"*\"]', '2026-11-24 21:09:27', '2026-12-24 21:09:27', '2026-11-24 21:09:27', '2026-11-24 21:09:27'),
(7, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '2380e7cc22fdffec1e599c1d5fb5a389bcfd386edc65862c54660e048d932f44', '[\"*\"]', '2026-11-24 21:09:51', '2026-12-24 21:09:51', '2026-11-24 21:09:51', '2026-11-24 21:09:51'),
(9, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'flutter-mobile', '63672ca6b72e2719723f386e7d009b9b9c3eac21e9ec84c365e8e80e1965d810', '[\"*\"]', '2026-11-24 21:17:44', '2026-12-24 21:17:44', '2026-11-24 21:17:44', '2026-11-24 21:17:44'),
(10, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', 'ee7de9571afd21d20f0f020f0b11bfe19fd93177dba8fd919e3c41ff95a72070', '[\"*\"]', '2026-11-24 21:18:04', '2026-12-24 21:18:04', '2026-11-24 21:18:04', '2026-11-24 21:18:04'),
(11, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '3279559711b87f92c86c4cab8a2ad9b138bdb6ae3dd537c659f221b843ddc8d9', '[\"*\"]', '2026-11-24 21:18:36', '2026-12-24 21:18:36', '2026-11-24 21:18:36', '2026-11-24 21:18:36'),
(12, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '503812ff054e3584750f70063a445df056b77dfc189b59d65e4767a0c0d4b743', '[\"*\"]', '2026-11-24 21:19:01', '2026-12-24 21:19:01', '2026-11-24 21:19:01', '2026-11-24 21:19:01'),
(13, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '316272885a83ff41c0b569cb57146d568ebf4e83d521505ac4da42138aed4434', '[\"*\"]', '2026-11-24 21:19:15', '2026-12-24 21:19:15', '2026-11-24 21:19:15', '2026-11-24 21:19:15'),
(14, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', 'e63c08c3a3722ee9f701972abba8604c068d7d2365dc6f92d0c203cdf377ec68', '[\"*\"]', '2026-11-24 21:20:15', '2026-12-24 21:20:15', '2026-11-24 21:20:15', '2026-11-24 21:20:15'),
(15, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '26d0a0337b09ce92bb1aaccfd3758bd899e1916d3b7797c8705b2e57758db1ad', '[\"*\"]', '2026-11-24 21:20:48', '2026-12-24 21:20:48', '2026-11-24 21:20:48', '2026-11-24 21:20:48'),
(16, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '51e06b2152b221db3f7ea5a63b08862e77048839c51bdad6af8c9251db24b053', '[\"*\"]', '2026-11-24 21:21:19', '2026-12-24 21:21:19', '2026-11-24 21:21:19', '2026-11-24 21:21:19'),
(17, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '8381eec1102a8de39777efe00d795685eb79e3b6133b3633947be26074e6088b', '[\"*\"]', '2026-11-24 21:21:38', '2026-12-24 21:21:38', '2026-11-24 21:21:38', '2026-11-24 21:21:38'),
(18, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'api-client', '063e8f33e201ecefb3aa36eff238c27e0fc28bc03d773c9f4c6856642823b83b', '[\"*\"]', '2026-11-24 21:22:43', '2026-12-24 21:22:43', '2026-11-24 21:22:43', '2026-11-24 21:22:43'),
(20, 'App\\Models\\User', '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'durian-farm-web', '936f27070f41cfac0b0bf75d472dc7943dd95968b26abc74855e0ab2d6b7b6ac', '[\"*\"]', '2026-11-25 01:35:19', '2026-12-25 01:31:24', '2026-11-25 01:31:24', '2026-11-25 01:35:19'),
(29, 'App\\Models\\User', '01a1f410-8852-74f1-aaaa-7c50ea43a39c', 'flutter-mobile', '27dec3b1f8e92937b9a1a43187f5e642b13e08f4e0967b8eb3a9040d12e09d43', '[\"*\"]', '2026-11-25 03:39:44', '2026-12-25 03:39:44', '2026-11-25 03:39:44', '2026-11-25 03:39:44'),
(31, 'App\\Models\\User', '01a21275-c1f0-7f95-855e-cefb0c760c70', 'durian-farm-web', '6addc9d1ca61907770f844933d332d38a7f34e7958c3521444811943fd6ed624', '[\"*\"]', '2026-11-25 05:05:15', '2026-12-25 04:27:17', '2026-11-25 04:27:17', '2026-11-25 05:05:15'),
(34, 'App\\Models\\User', '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'durian-farm-web', '24fb829f66e1dd3fba7d6e4f994fc1c47bd22c17ee8c1aed06590b8e5349b1e2', '[\"*\"]', '2026-11-25 05:19:35', '2026-12-25 05:18:28', '2026-11-25 05:18:28', '2026-11-25 05:19:35'),
(36, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', '0b1f42e78c18f18c121caf05286c9fec9d4353dab7ca0ac7c6b302413c949f3e', '[\"*\"]', '2026-11-25 19:17:00', '2026-12-25 19:08:16', '2026-11-25 19:08:16', '2026-11-25 19:17:00'),
(37, 'App\\Models\\User', '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'durian-farm-web', '2b8c8cb7c1c16a1bc4965d3de541ff6093341a24a01fd32446548990bf55ab0f', '[\"*\"]', '2026-11-25 22:36:58', '2026-12-25 22:00:33', '2026-11-25 22:00:33', '2026-11-25 22:36:58'),
(38, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', '326a72e10d2b90501d3e750e4ed6611fd3fd1f20458e39e74877eb88a87f7704', '[\"*\"]', '2026-11-26 03:16:48', '2026-12-26 01:26:35', '2026-11-26 01:26:35', '2026-11-26 03:16:48'),
(39, 'App\\Models\\User', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', '815c5718a6b338eaa4dfc8299728ab206aeb5f121f28caf42c851c00d57f20a7', '[\"*\"]', '2026-11-26 01:55:13', '2026-12-26 01:55:13', '2026-11-26 01:55:13', '2026-11-26 01:55:13'),
(40, 'App\\Models\\User', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', '298c73b45824f9ecde6c19bfdbed58b57db5a72ffbc50c121ea0a205bb1281af', '[\"*\"]', '2026-11-26 03:27:23', '2026-12-26 03:27:22', '2026-11-26 03:27:22', '2026-11-26 03:27:23'),
(43, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', 'c7a4d4f8e16cf95345fdad67245c9da02fde6186ff6e16394628480605da5744', '[\"*\"]', '2026-11-26 05:43:38', '2026-12-26 05:10:42', '2026-11-26 05:10:42', '2026-11-26 05:43:38'),
(45, 'App\\Models\\User', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', '2f1f8b65f57f9d8aa2ca9d0993aa61e9e6b198797abc73a2c71a6c84e2a1e960', '[\"*\"]', '2026-11-26 05:33:10', '2026-12-26 05:33:10', '2026-11-26 05:33:10', '2026-11-26 05:33:10'),
(46, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', 'ce5752d1329b6a6127d443d88ec097569a36c7870e0b6adb027c61e6a435f734', '[\"*\"]', '2026-11-26 06:19:37', '2026-12-26 06:17:49', '2026-11-26 06:17:49', '2026-11-26 06:19:37'),
(47, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', '8a9debebb14edb8125dec26e7f125696472ad7e1a6de31996be46ae684aa3d2d', '[\"*\"]', '2026-11-26 10:41:45', '2026-12-26 08:58:57', '2026-11-26 08:58:57', '2026-11-26 10:41:45'),
(48, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', '87e008dcf41e96ce50899855a6ff807817fc82de39df564cb52441c43057e6bb', '[\"*\"]', '2026-11-26 16:21:19', '2026-12-26 10:43:41', '2026-11-26 10:43:41', '2026-11-26 16:21:19'),
(50, 'App\\Models\\User', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', 'd933f964cd813e806361eb1df50ef90ae7cb8979cacc677f5ae9d6c92ad82d1b', '[\"*\"]', '2026-11-26 11:09:06', '2026-12-26 11:09:06', '2026-11-26 11:09:06', '2026-11-26 11:09:06'),
(51, 'App\\Models\\User', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', '9ad60195fe8334acdee455e27c59f458207b7bd1c236d70899a04c9a72b566ae', '[\"*\"]', '2026-11-26 16:20:54', '2026-12-26 16:14:20', '2026-11-26 16:14:20', '2026-11-26 16:20:54'),
(52, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', 'ac8df9aa338150b83859bed3dd63b8ac2c4eb600cfb8f07c4f18bd9f69e12e93', '[\"*\"]', '2026-11-26 20:40:10', '2026-12-26 19:27:40', '2026-11-26 19:27:40', '2026-11-26 20:40:10'),
(53, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', 'e175aba5a271fb399e7bde6dbdbbb7301fc2e90b678b096815e0892e80a62cfe', '[\"*\"]', '2026-11-27 00:53:37', '2026-12-26 23:16:40', '2026-11-26 23:16:40', '2026-11-27 00:53:37'),
(54, 'App\\Models\\User', '01a1ed5a-0c02-74fd-b47b-e95e35496d42', 'durian-farm-web', '7dfa29a07a284d87c9d8ea454ff19da013d1f41551243f9c3a976e1cdf50ad11', '[\"*\"]', '2026-11-27 03:27:05', '2026-12-27 02:24:57', '2026-11-27 02:24:57', '2026-11-27 03:27:05'),
(55, 'App\\Models\\User', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'durian-farm-web', 'ff27b1d72418e97ddaeffc4b9a71a5491b58ff19e22b87eb56778db768017166', '[\"*\"]', '2026-11-27 03:21:43', '2026-12-27 02:38:20', '2026-11-27 02:38:20', '2026-11-27 03:21:43'),
(58, 'App\\Models\\User', '01a2067e-339e-749b-89ae-850a51d40906', 'durian-farm-web', '9a2f2eecff77e3de5139e00937b33e9da2a3490c6ca9c4dfb4c52f4c15b8c35d', '[\"*\"]', '2026-11-27 06:52:56', '2026-12-27 06:48:46', '2026-11-27 06:48:46', '2026-11-27 06:52:56'),
(59, 'App\\Models\\User', '01a1f410-8834-730e-b635-1dd8fd43fd1d', 'durian-farm-web', '9e89b8860b9a676e3233d0d6490336d21b9da9cd8e07de58d42a15037918bb9f', '[\"*\"]', '2026-11-27 07:32:26', '2026-12-27 06:53:19', '2026-11-27 06:53:19', '2026-11-27 07:32:26'),
(63, 'App\\Models\\User', '01a1f410-886f-7fef-abef-28b68b425637', 'durian-farm-web', '5ce9b3f9facf17bb236b709f78487947c31bdb194d8e41ae91b65fc9725b8946', '[\"*\"]', '2026-11-27 07:53:07', '2026-12-27 07:17:04', '2026-11-27 07:17:04', '2026-11-27 07:53:07');

-- --------------------------------------------------------

--
-- Table structure for table `product_categories`
--

CREATE TABLE `product_categories` (
  `id` char(36) NOT NULL,
  `name` varchar(120) NOT NULL,
  `description` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `product_categories`
--

INSERT INTO `product_categories` (`id`, `name`, `description`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f410-82a8-78bc-87fd-63926df90208', 'Pupuk Tanaman', 'Pupuk organik dan anorganik untuk nutrisi tanaman durian', 1, '2026-11-19 06:48:05', '2026-11-19 06:48:05', NULL),
('01a1f410-82aa-7d26-8ef5-663e18927cd9', 'Pestisida & Fungisida', 'Proteksi tanaman dari hama serangga dan jamur', 1, '2026-11-19 06:48:05', '2026-11-19 06:48:05', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` char(36) NOT NULL,
  `name` varchar(100) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
('01a1ed5a-0624-7c10-963e-a5511661cc1e', 'super_admin', 'Super Administrator dengan hak akses penuh ke seluruh sistem', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', 'admin', 'Administrator perkebunan untuk mengelola master data dan aktivitas', '2026-11-17 23:31:02', '2026-11-17 23:31:02'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', 'petani', 'Petani (Pengelola Kebun) yang memiliki/mengelola kebun, menambahkan kebun dan tenaga kerja', '2026-11-26 03:04:41', '2026-11-26 03:04:41'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', 'tenaga_kerja', 'Tenaga Kerja Kebun untuk pencatatan lapangan operasional dan sinkronisasi mobile', '2026-11-26 03:04:41', '2026-11-26 03:04:41'),
('01a21750-7ed9-7293-b58a-a7887c2fc269', 'pemerintah_desa', 'Pemerintah Desa / Perangkat Desa untuk memantau ringkasan wilayah desa dan mengajukan blok', '2026-11-26 03:04:41', '2026-11-26 03:04:41');

-- --------------------------------------------------------

--
-- Table structure for table `role_permissions`
--

CREATE TABLE `role_permissions` (
  `role_id` char(36) NOT NULL,
  `permission_id` char(36) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_permissions`
--

INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05c8-7a45-866c-12af9e6684a0'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05db-70d0-b512-e2ffb37bcdee'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05df-7fc6-b454-bb967f1cb25d'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05e3-7272-a8b0-9de7806ce452'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05e5-7024-a8b8-c7f234af7000'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05e7-7c04-a2c3-9dacd2b1bc1e'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05ea-71c2-83bc-fb819d9d2555'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05ec-70d0-8908-7e281ed6d0fc'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05ee-72d9-98bd-42e623b3abad'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05f1-74b4-b4d5-e68d9db251fb'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05f3-78b0-8320-7beac0cfb28b'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05f5-7985-a231-b1f3ee67e302'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05f9-7683-bbfa-04deabb4c7d6'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-05fb-7368-857a-00f3b6eaaa30'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-0604-7337-bd61-02c77f69d835'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-0607-709f-8ea2-51432765e5b9'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-060a-7374-9d0c-dd0de0b6bc74'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-060c-73c2-95b0-5ab8d3f0ad64'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-060e-766a-a985-414bfb453bff'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-0612-7a83-90f5-1f0370dfd7ff'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-0614-7d2b-a616-4d5bb6f83143'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-0618-797c-81de-820ffc2f1f0e'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-061d-7a72-a667-e06fa66cbbf8'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a1ed5a-0620-73be-a20a-f372455f6a10'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a21750-7e7b-7076-8660-9a4989b8d9fb'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a21750-7e8d-7c56-92ba-f4c16ae7887c'),
('01a1ed5a-0624-7c10-963e-a5511661cc1e', '01a21750-7e90-7fe7-a361-22bc06cfaa86'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05c8-7a45-866c-12af9e6684a0'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05db-70d0-b512-e2ffb37bcdee'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05e3-7272-a8b0-9de7806ce452'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05e7-7c04-a2c3-9dacd2b1bc1e'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05ea-71c2-83bc-fb819d9d2555'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05ec-70d0-8908-7e281ed6d0fc'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05ee-72d9-98bd-42e623b3abad'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05f1-74b4-b4d5-e68d9db251fb'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05f3-78b0-8320-7beac0cfb28b'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05f5-7985-a231-b1f3ee67e302'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05f9-7683-bbfa-04deabb4c7d6'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-05fb-7368-857a-00f3b6eaaa30'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-0604-7337-bd61-02c77f69d835'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-0607-709f-8ea2-51432765e5b9'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-060a-7374-9d0c-dd0de0b6bc74'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-060c-73c2-95b0-5ab8d3f0ad64'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-060e-766a-a985-414bfb453bff'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-0612-7a83-90f5-1f0370dfd7ff'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-0614-7d2b-a616-4d5bb6f83143'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-0618-797c-81de-820ffc2f1f0e'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a1ed5a-0620-73be-a20a-f372455f6a10'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a21750-7e7b-7076-8660-9a4989b8d9fb'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a21750-7e8d-7c56-92ba-f4c16ae7887c'),
('01a1ed5a-0656-74f5-8893-355bd1a80946', '01a21750-7e90-7fe7-a361-22bc06cfaa86'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-05ec-70d0-8908-7e281ed6d0fc'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-05f1-74b4-b4d5-e68d9db251fb'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-05f3-78b0-8320-7beac0cfb28b'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-05f5-7985-a231-b1f3ee67e302'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-05f9-7683-bbfa-04deabb4c7d6'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-05fb-7368-857a-00f3b6eaaa30'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-0604-7337-bd61-02c77f69d835'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-060a-7374-9d0c-dd0de0b6bc74'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-060c-73c2-95b0-5ab8d3f0ad64'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-0612-7a83-90f5-1f0370dfd7ff'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-0614-7d2b-a616-4d5bb6f83143'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a1ed5a-0618-797c-81de-820ffc2f1f0e'),
('01a21750-7eb7-7bf7-a846-9ceae0f33fa1', '01a21750-7e7b-7076-8660-9a4989b8d9fb'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-05ec-70d0-8908-7e281ed6d0fc'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-05f5-7985-a231-b1f3ee67e302'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-05f9-7683-bbfa-04deabb4c7d6'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-05fb-7368-857a-00f3b6eaaa30'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-0604-7337-bd61-02c77f69d835'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-060a-7374-9d0c-dd0de0b6bc74'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-060c-73c2-95b0-5ab8d3f0ad64'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-0612-7a83-90f5-1f0370dfd7ff'),
('01a21750-7ecc-7fa9-bbb8-18812cdb5974', '01a1ed5a-0620-73be-a20a-f372455f6a10'),
('01a21750-7ed9-7293-b58a-a7887c2fc269', '01a1ed5a-05ec-70d0-8908-7e281ed6d0fc'),
('01a21750-7ed9-7293-b58a-a7887c2fc269', '01a1ed5a-0614-7d2b-a616-4d5bb6f83143'),
('01a21750-7ed9-7293-b58a-a7887c2fc269', '01a21750-7e8d-7c56-92ba-f4c16ae7887c');

-- --------------------------------------------------------

--
-- Table structure for table `sessions`
--

CREATE TABLE `sessions` (
  `id` varchar(255) NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `user_agent` text DEFAULT NULL,
  `payload` longtext NOT NULL,
  `last_activity` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sessions`
--

INSERT INTO `sessions` (`id`, `user_id`, `ip_address`, `user_agent`, `payload`, `last_activity`) VALUES
('u78JMrIYOwJdikskM7T3zIt7M8BaqsMDJ0OKW9eJ', NULL, '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiJXNEtFNnRsN0xQZUw4RTd3Z3J2VEJ4cDRKVElzVnd5aTdhUU92RXpJIiwiZmlsYW1lbnQiOnsibm90aWZpY2F0aW9ucyI6eyJtYWlsYm94IjoiZDBmMTVhNGY2NGMzZmY4MWJiNTM0NzE3ODg5NWVlMzRkYzVjYmQwNzE1NmZiZDkyOWZkNTBlY2Y4YjZjNDM5MyJ9fSwiX3ByZXZpb3VzIjp7InVybCI6Imh0dHA6XC9cLzAuMC4wLjA6ODAwMFwvYWRtaW5cL2xvZ2luIiwicm91dGUiOiJmaWxhbWVudC5hZG1pbi5hdXRoLmxvZ2luIn0sIl9mbGFzaCI6eyJvbGQiOltdLCJuZXciOltdfSwidXJsIjp7ImludGVuZGVkIjoiaHR0cDpcL1wvMC4wLjAuMDo4MDAwXC9hZG1pbiJ9fQ==', 1795786336),
('wX44WuCtu6oahMCEyWgxAY2Z64PwmFOmpo6dKITG', '01a1ed5a-0c02-74fd-b47b-e95e35496d42', '127.0.0.1', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/158.0.0.0 Safari/537.36', 'eyJfdG9rZW4iOiIweFNqNlFnUWVrTndZaUJXUE01MTJMWUt0TEM3UzgzM1RibER5b3BNIiwiZmlsYW1lbnQiOnsibm90aWZpY2F0aW9ucyI6eyJtYWlsYm94IjoiT3R1VDhWTUZzU0plQVZRaTB2MmdqWWJySEpqYlBxTGJJSjNWSVlIUCJ9LCJ0YWJsZXMiOnsiNDA1MjVjYjJjZDY4MDU4MGMzM2YzN2Q3MzI4MmUyODU2NDg1OThjZTlmYjg4MjM4YzUwNzQ1ODQ5ZTE4NTZkYiI6eyJjb2x1bW5zIjpbeyJ0eXBlIjoiY29sdW1uIiwibmFtZSI6InNlc3Npb24uaGFydmVzdF9kYXRlIiwibGFiZWwiOiJUYW5nZ2FsIFBhbmVuIiwiaXNIaWRkZW4iOmZhbHNlLCJpc1RvZ2dsZWQiOnRydWUsImlzVG9nZ2xlYWJsZSI6ZmFsc2UsImlzVG9nZ2xlZEhpZGRlbkJ5RGVmYXVsdCI6bnVsbH0seyJ0eXBlIjoiY29sdW1uIiwibmFtZSI6ImdhcmRlbi5uYW1lIiwibGFiZWwiOiJLZWJ1biIsImlzSGlkZGVuIjpmYWxzZSwiaXNUb2dnbGVkIjp0cnVlLCJpc1RvZ2dsZWFibGUiOmZhbHNlLCJpc1RvZ2dsZWRIaWRkZW5CeURlZmF1bHQiOm51bGx9LHsidHlwZSI6ImNvbHVtbiIsIm5hbWUiOiJ0cmVlLnRyZWVfY29kZSIsImxhYmVsIjoiS29kZSBQb2hvbiIsImlzSGlkZGVuIjpmYWxzZSwiaXNUb2dnbGVkIjp0cnVlLCJpc1RvZ2dsZWFibGUiOmZhbHNlLCJpc1RvZ2dsZWRIaWRkZW5CeURlZmF1bHQiOm51bGx9LHsidHlwZSI6ImNvbHVtbiIsIm5hbWUiOiJ0cmVlLnZhcmlldHkubmFtZSIsImxhYmVsIjoiVmFyaWV0YXMiLCJpc0hpZGRlbiI6ZmFsc2UsImlzVG9nZ2xlZCI6dHJ1ZSwiaXNUb2dnbGVhYmxlIjpmYWxzZSwiaXNUb2dnbGVkSGlkZGVuQnlEZWZhdWx0IjpudWxsfSx7InR5cGUiOiJjb2x1bW4iLCJuYW1lIjoiZnJ1aXRfY291bnQiLCJsYWJlbCI6Ikp1bWxhaCBCdWFoIiwiaXNIaWRkZW4iOmZhbHNlLCJpc1RvZ2dsZWQiOnRydWUsImlzVG9nZ2xlYWJsZSI6ZmFsc2UsImlzVG9nZ2xlZEhpZGRlbkJ5RGVmYXVsdCI6bnVsbH0seyJ0eXBlIjoiY29sdW1uIiwibmFtZSI6InRvdGFsX3dlaWdodF9rZyIsImxhYmVsIjoiQmVyYXQgKGtnKSIsImlzSGlkZGVuIjpmYWxzZSwiaXNUb2dnbGVkIjp0cnVlLCJpc1RvZ2dsZWFibGUiOmZhbHNlLCJpc1RvZ2dsZWRIaWRkZW5CeURlZmF1bHQiOm51bGx9XX0sIjZjM2I0MzA0YzgwMWQxNzRmOTlhYTUxMmU2OTZhMjA5NWEzMjVlYzk2NWM2YWUxODljZDU2ZmU1ZTg0OWZkMzQiOnsiY29sdW1ucyI6W3sidHlwZSI6ImNvbHVtbiIsIm5hbWUiOiJ2aWxsYWdlX2NvZGUiLCJsYWJlbCI6IktvZGUiLCJpc0hpZGRlbiI6ZmFsc2UsImlzVG9nZ2xlZCI6dHJ1ZSwiaXNUb2dnbGVhYmxlIjpmYWxzZSwiaXNUb2dnbGVkSGlkZGVuQnlEZWZhdWx0IjpudWxsfSx7InR5cGUiOiJjb2x1bW4iLCJuYW1lIjoibmFtZSIsImxhYmVsIjoiRGVzYSIsImlzSGlkZGVuIjpmYWxzZSwiaXNUb2dnbGVkIjp0cnVlLCJpc1RvZ2dsZWFibGUiOmZhbHNlLCJpc1RvZ2dsZWRIaWRkZW5CeURlZmF1bHQiOm51bGx9LHsidHlwZSI6ImNvbHVtbiIsIm5hbWUiOiJkaXN0cmljdCIsImxhYmVsIjoiS2VjYW1hdGFuIiwiaXNIaWRkZW4iOmZhbHNlLCJpc1RvZ2dsZWQiOnRydWUsImlzVG9nZ2xlYWJsZSI6ZmFsc2UsImlzVG9nZ2xlZEhpZGRlbkJ5RGVmYXVsdCI6bnVsbH0seyJ0eXBlIjoiY29sdW1uIiwibmFtZSI6InJlZ2VuY3kiLCJsYWJlbCI6IkthYnVwYXRlbiIsImlzSGlkZGVuIjpmYWxzZSwiaXNUb2dnbGVkIjp0cnVlLCJpc1RvZ2dsZWFibGUiOmZhbHNlLCJpc1RvZ2dsZWRIaWRkZW5CeURlZmF1bHQiOm51bGx9LHsidHlwZSI6ImNvbHVtbiIsIm5hbWUiOiJibG9ja3NfY291bnQiLCJsYWJlbCI6IkJsb2siLCJpc0hpZGRlbiI6ZmFsc2UsImlzVG9nZ2xlZCI6dHJ1ZSwiaXNUb2dnbGVhYmxlIjpmYWxzZSwiaXNUb2dnbGVkSGlkZGVuQnlEZWZhdWx0IjpudWxsfSx7InR5cGUiOiJjb2x1bW4iLCJuYW1lIjoiZ2FyZGVuc19jb3VudCIsImxhYmVsIjoiS2VidW4iLCJpc0hpZGRlbiI6ZmFsc2UsImlzVG9nZ2xlZCI6dHJ1ZSwiaXNUb2dnbGVhYmxlIjpmYWxzZSwiaXNUb2dnbGVkSGlkZGVuQnlEZWZhdWx0IjpudWxsfV19fX0sIl9wcmV2aW91cyI6eyJ1cmwiOiJodHRwOlwvXC9sb2NhbGhvc3Q6ODAwMFwvYWRtaW5cL3ZpbGxhZ2VzIiwicm91dGUiOiJmaWxhbWVudC5hZG1pbi5yZXNvdXJjZXMudmlsbGFnZXMuaW5kZXgifSwiX2ZsYXNoIjp7Im9sZCI6W10sIm5ldyI6W119LCJ1cmwiOltdLCJsb2dpbl93ZWJfNTliYTM2YWRkYzJiMmY5NDAxNTgwZjAxNGM3ZjU4ZWE0ZTMwOTg5ZCI6IjAxYTFlZDVhLTBjMDItNzRmZC1iNDdiLWU5NWUzNTQ5NmQ0MiIsInBhc3N3b3JkX2hhc2hfd2ViIjoiMmFmMTM4MTlmNjU0ODJhNmYxOGM5ZTcxNWM4ZTQzNjVlYmI5NzIyN2Y4MzgyZDViMjNhYmRhM2ZjOTFiZmMxNyJ9', 1795746733);

-- --------------------------------------------------------

--
-- Table structure for table `spraying_items`
--

CREATE TABLE `spraying_items` (
  `id` char(36) NOT NULL,
  `spraying_record_id` char(36) NOT NULL,
  `product_id` char(36) NOT NULL,
  `quantity` decimal(12,3) DEFAULT NULL,
  `unit` varchar(50) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `spraying_records`
--

CREATE TABLE `spraying_records` (
  `id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `activity_date` datetime NOT NULL,
  `spraying_method` varchar(100) DEFAULT NULL,
  `dosage_notes` text DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `sync_logs`
--

CREATE TABLE `sync_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` char(36) DEFAULT NULL,
  `device_identifier` varchar(150) DEFAULT NULL,
  `client_transaction_id` varchar(100) NOT NULL,
  `entity_type` varchar(100) NOT NULL,
  `entity_id` varchar(100) NOT NULL,
  `sync_status` enum('pending','success','failed','conflict') NOT NULL DEFAULT 'pending',
  `error_message` text DEFAULT NULL,
  `synced_at` datetime DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `sync_logs`
--

INSERT INTO `sync_logs` (`id`, `user_id`, `device_identifier`, `client_transaction_id`, `entity_type`, `entity_id`, `sync_status`, `error_message`, `synced_at`, `created_at`) VALUES
(1, '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', 'b927f2f1-6630-4c77-b72d-b90f8f65793b', 'tree_measurement', '02e919b8-2a2b-43cc-8526-fa15fc93245a', 'success', NULL, '2026-11-26 23:18:21', '2026-11-26 16:18:21'),
(2, '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', '6b08d591-3ccd-45d9-808e-3db2ddb6c429', 'fertilization', '87ce448f-1a5a-4a3c-999b-d7e3b78c1fa1', 'success', NULL, '2026-11-26 23:20:54', '2026-11-26 16:20:54'),
(3, '01a2067e-3378-70fd-bf55-be73e0a8e3e8', 'flutter-mobile', '34aa7a8b-1a4f-4f41-9014-14287fa5a523', 'fertilization', 'c085e932-7d6d-4c46-9e4f-6c87c21e80cf', 'success', NULL, '2026-11-26 23:20:54', '2026-11-26 16:20:54');

-- --------------------------------------------------------

--
-- Table structure for table `trees`
--

CREATE TABLE `trees` (
  `id` char(36) NOT NULL,
  `garden_id` char(36) NOT NULL,
  `variety_id` char(36) DEFAULT NULL,
  `tree_code` varchar(100) NOT NULL,
  `tree_identity_number` varchar(50) DEFAULT NULL,
  `tree_name` varchar(150) DEFAULT NULL,
  `planted_at` date DEFAULT NULL,
  `planting_age_months` int(10) UNSIGNED DEFAULT NULL,
  `initial_diameter_cm` decimal(8,2) DEFAULT NULL,
  `initial_height_m` decimal(8,2) DEFAULT NULL,
  `initial_canopy_width_m` decimal(8,2) DEFAULT NULL,
  `latitude` decimal(10,7) DEFAULT NULL,
  `longitude` decimal(10,7) DEFAULT NULL,
  `status` enum('active','inactive','unproductive','sick','monitoring','dead','removed') NOT NULL DEFAULT 'active',
  `notes` text DEFAULT NULL,
  `photo_path` varchar(500) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `trees`
--

INSERT INTO `trees` (`id`, `garden_id`, `variety_id`, `tree_code`, `tree_identity_number`, `tree_name`, `planted_at`, `planting_age_months`, `initial_diameter_cm`, `initial_height_m`, `initial_canopy_width_m`, `latitude`, `longitude`, `status`, `notes`, `photo_path`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f3f5-2db1-7ca3-97d0-f285f7352cdf', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '01a1f3f3-5419-7f12-866d-e5a0d03805df', '1', '00.02.02.01-BW-0001', 'gatau', '2026-02-11', NULL, NULL, NULL, NULL, 1.0000000, 1.0000000, 'active', 'm', NULL, '2026-11-19 06:18:13', '2026-11-22 22:47:09', NULL),
('01a1f410-8276-7b58-8d70-680e4387deac', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f40f-2cbc-7d37-8302-d0b0f5e12c57', 'MK-001', '00.02.01.01-MK-0001', 'Pohon Musang King Inti 1', '2022-11-19', 48, 22.50, 5.20, 4.00, -6.9123500, 106.8234600, 'active', 'Pohon induk produktivitas tinggi', NULL, '2026-11-19 06:48:05', '2026-11-22 22:47:09', NULL),
('01a1f410-8292-77eb-8390-924dc002b36a', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f40f-2cc0-7164-a042-b2d8e84b4ef2', 'DH-001', '00.02.01.01-DH-0001', 'Pohon Duri Hitam Unggul 1', '2023-11-19', 36, 18.00, 4.50, 3.50, -6.9124000, 106.8235000, 'active', 'Fase pembungaan awal', NULL, '2026-11-19 06:48:05', '2026-11-22 22:47:09', NULL),
('01a1f410-829f-7620-97c2-5e52fdba25b9', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f3f3-5419-7f12-866d-e5a0d03805df', 'BW-001', '00.02.01.01-BW-0001', 'Pohon Bawor Blok A', '2024-11-19', 24, 14.50, 3.80, 2.90, -6.9124500, 106.8235500, 'monitoring', 'Pemulihan pasca pemangkasan tunas air', NULL, '2026-11-19 06:48:05', '2026-11-22 22:47:09', NULL),
('01a1f45d-5182-71ce-83cd-a49ddf86324f', '01a1f40f-2cb6-799d-b541-145ed21e5e9a', '01a1f40f-2cbc-7d37-8302-d0b0f5e12c57', '2', '00.02.01.01-MK-0002', 'gatau', '3211-02-12', NULL, NULL, NULL, NULL, 1.0000000, 2.0000000, 'active', NULL, NULL, '2026-11-19 08:11:58', '2026-11-22 22:47:09', NULL),
('01a20679-7f19-7f60-979f-41a4397fb69c', '01a1f3f1-4b81-7bc2-9f63-60e07d0eb386', '01a1f3f3-5419-7f12-866d-e5a0d03805df', '5', '00.02.02.01-BW-0002', 'gatau', '2022-02-22', NULL, NULL, NULL, NULL, 1.0000000, 1.0000000, 'active', NULL, NULL, '2026-11-22 20:35:55', '2026-11-22 22:47:09', NULL),
('01a2067e-2db3-78d4-b6c3-c6760ad5f1a2', '01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', '01a1f40f-2cbc-7d37-8302-d0b0f5e12c57', 'MK-001', '00.02.02.02-MK-0001', 'Pohon Musang King Inti 1', '2022-11-23', 48, 22.50, 5.20, 4.00, -6.9123500, 106.8234600, 'active', 'Pohon induk produktivitas tinggi', NULL, '2026-11-22 20:41:02', '2026-11-22 22:47:09', NULL),
('01a2067e-2dc8-7c28-9b2a-158f807107a3', '01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', '01a1f40f-2cc0-7164-a042-b2d8e84b4ef2', 'DH-001', '00.02.02.02-DH-0001', 'Pohon Duri Hitam Unggul 1', '2023-11-23', 36, 18.00, 4.50, 3.50, -6.9124000, 106.8235000, 'active', 'Fase pembungaan awal', NULL, '2026-11-22 20:41:02', '2026-11-22 22:47:09', NULL),
('01a2067e-2dd6-7953-9195-1431c5c8a768', '01a2067e-2d9c-744d-9ad1-9eeb3b2e0d8b', '01a1f3f3-5419-7f12-866d-e5a0d03805df', 'BW-001', '00.02.02.02-BW-0001', 'Pohon Bawor Blok A', '2024-11-23', 24, 14.50, 3.80, 2.90, -6.9124500, 106.8235500, 'monitoring', 'Pemulihan pasca pemangkasan tunas air', NULL, '2026-11-22 20:41:02', '2026-11-22 22:47:09', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `tree_measurements`
--

CREATE TABLE `tree_measurements` (
  `id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `measured_at` datetime NOT NULL,
  `diameter_cm` decimal(8,2) DEFAULT NULL,
  `height_m` decimal(8,2) DEFAULT NULL,
  `canopy_width_m` decimal(8,2) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `recorded_by` char(36) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tree_measurements`
--

INSERT INTO `tree_measurements` (`id`, `tree_id`, `measured_at`, `diameter_cm`, `height_m`, `canopy_width_m`, `notes`, `recorded_by`, `created_at`, `deleted_at`) VALUES
('01a1fd99-ce15-76a7-94a5-4263fe8e9205', '01a1f410-829f-7620-97c2-5e52fdba25b9', '2026-11-21 10:14:08', 10.00, 120.00, 2.00, NULL, NULL, '2026-11-21 03:14:37', NULL),
('02e919b8-2a2b-43cc-8526-fa15fc93245a', '01a1f3f5-2db1-7ca3-97d0-f285f7352cdf', '2026-11-27 06:17:45', 7.00, 7.00, 8.00, 'sehat walafiat', '01a2067e-3378-70fd-bf55-be73e0a8e3e8', '2026-11-26 16:18:21', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `tree_qr_codes`
--

CREATE TABLE `tree_qr_codes` (
  `id` char(36) NOT NULL,
  `tree_id` char(36) NOT NULL,
  `qr_code` varchar(255) NOT NULL,
  `public_token` varchar(100) NOT NULL,
  `generated_at` datetime NOT NULL DEFAULT current_timestamp(),
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `public_fields` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`public_fields`)),
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `tree_qr_codes`
--

INSERT INTO `tree_qr_codes` (`id`, `tree_id`, `qr_code`, `public_token`, `generated_at`, `is_active`, `public_fields`, `created_at`) VALUES
('01a1f410-828e-739d-8a8c-ddab85204937', '01a1f410-8276-7b58-8d70-680e4387deac', 'http://localhost:8000/t/QSbd89l5nnkXUqSMYOKYvlSCNQfteAhilCGuG45Z', 'QSbd89l5nnkXUqSMYOKYvlSCNQfteAhilCGuG45Z', '2026-11-19 13:48:05', 1, NULL, '2026-11-19 06:48:05'),
('01a1f410-829a-7758-ab89-f418b63e71ed', '01a1f410-8292-77eb-8390-924dc002b36a', 'http://localhost:8000/t/165Ha33pAXw7jl2l04tDDT1NJGQq9VMA1CCHVtIG', '165Ha33pAXw7jl2l04tDDT1NJGQq9VMA1CCHVtIG', '2026-11-19 13:48:05', 1, NULL, '2026-11-19 06:48:05'),
('01a1f410-82a3-7b12-843d-4a79be2a2992', '01a1f410-829f-7620-97c2-5e52fdba25b9', 'http://localhost:8000/t/Jh9XsPiNIV61zbBtjy5ady9beupgrD6C7jZh6fg0', 'Jh9XsPiNIV61zbBtjy5ady9beupgrD6C7jZh6fg0', '2026-11-26 05:36:23', 1, NULL, '2026-11-19 06:48:05'),
('01a1f415-3aab-7189-b535-5399c5a4f537', '01a1f3f5-2db1-7ca3-97d0-f285f7352cdf', 'http://localhost:8000/t/y4eEkxNR9GOATJ0gH0NKZt9VleADrZVq4JkbspZu', 'y4eEkxNR9GOATJ0gH0NKZt9VleADrZVq4JkbspZu', '2026-11-19 13:53:14', 1, NULL, '2026-11-19 06:53:14'),
('01a1f45d-639b-7178-877c-0bf3a11dd8a0', '01a1f45d-5182-71ce-83cd-a49ddf86324f', 'http://localhost:8000/t/pP8TeAnrnGUfz30GOVIJSmGoi6TRj73i4bNNxIrU', 'pP8TeAnrnGUfz30GOVIJSmGoi6TRj73i4bNNxIrU', '2026-11-19 15:12:03', 1, NULL, '2026-11-19 08:12:03'),
('01a2067e-2dbe-7b3f-80bb-deab9d036c16', '01a2067e-2db3-78d4-b6c3-c6760ad5f1a2', 'http://localhost:8000/t/hlu6qf3HeIPkGjzH2gWnmUnZUK6nwqzx6KY9ZHW9', 'hlu6qf3HeIPkGjzH2gWnmUnZUK6nwqzx6KY9ZHW9', '2026-11-23 03:41:02', 1, NULL, '2026-11-22 20:41:02'),
('01a2067e-2dcd-7062-bcff-f3f4c4e596e4', '01a2067e-2dc8-7c28-9b2a-158f807107a3', 'http://localhost:8000/t/GnsjICos5pKmhRxiahuZgVkcMrotRiiVj1EAJ496', 'GnsjICos5pKmhRxiahuZgVkcMrotRiiVj1EAJ496', '2026-11-23 03:41:02', 1, NULL, '2026-11-22 20:41:02'),
('01a2067e-2ddb-735c-bb84-47313c89c8d5', '01a2067e-2dd6-7953-9195-1431c5c8a768', 'http://localhost:8000/t/XBNg5wxlVVIoGh5MfAC4f72jQXkXONe9q6Qe7vrw', 'XBNg5wxlVVIoGh5MfAC4f72jQXkXONe9q6Qe7vrw', '2026-11-23 03:41:02', 1, NULL, '2026-11-22 20:41:02'),
('01a21c62-ad38-7e83-81fa-77621a4af69e', '01a20679-7f19-7f60-979f-41a4397fb69c', 'http://localhost:8000/t/3zVJ5thePIFdF74Er1BaexxUCh7O1QaYIqoDkYfa', '3zVJ5thePIFdF74Er1BaexxUCh7O1QaYIqoDkYfa', '2026-11-27 09:43:07', 1, NULL, '2026-11-27 02:42:38');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` char(36) NOT NULL,
  `organization_id` char(36) DEFAULT NULL,
  `village_id` char(36) DEFAULT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(30) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `organization_id`, `village_id`, `name`, `email`, `password`, `phone`, `is_active`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1ed5a-0c02-74fd-b47b-e95e35496d42', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Super Administrator', 'admin@durianfarm.test', '$2y$12$T19PoBsffqn4O4eZR9G5q.kA4yikzOMDC5fo2b92zPH5E4M.C8eie', '081234567890', 1, '2026-11-17 23:31:03', '2026-11-17 23:31:03', NULL),
('01a1f410-8834-730e-b635-1dd8fd43fd1d', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Super Administrator', 'superadmin@durianfarm.test', '$2y$12$UTFpjU0EimZux3Hs4zXoNuj5jDyn3dDgPm2XCChacz.BcvLlY3FMK', '081234567801', 1, '2026-11-19 06:48:06', '2026-11-19 06:48:06', NULL),
('01a1f410-8841-7e28-bddb-d6aab81353c0', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Admin Operasional Perkebunan', 'admin_kebun@durianfarm.test', '$2y$12$UTFpjU0EimZux3Hs4zXoNuj5jDyn3dDgPm2XCChacz.BcvLlY3FMK', '081234567802', 1, '2026-11-19 06:48:06', '2026-11-19 06:48:06', NULL),
('01a1f410-884b-70e1-a1fd-905b0b92200a', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Ir. Bambang Santoso (Pengelola)', 'manager@durianfarm.test', '$2y$12$UTFpjU0EimZux3Hs4zXoNuj5jDyn3dDgPm2XCChacz.BcvLlY3FMK', '081234567803', 1, '2026-11-19 06:48:06', '2026-11-19 06:48:06', NULL),
('01a1f410-8852-74f1-aaaa-7c50ea43a39c', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Suryono (Petani Lapangan)', 'petani@durianfarm.test', '$2y$12$UTFpjU0EimZux3Hs4zXoNuj5jDyn3dDgPm2XCChacz.BcvLlY3FMK', '081234567804', 1, '2026-11-19 06:48:06', '2026-11-19 06:48:06', NULL),
('01a1f410-886f-7fef-abef-28b68b425637', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'H. Rahmat Hidayat (Pemilik Kebun)', 'pemilik@durianfarm.test', '$2y$12$UTFpjU0EimZux3Hs4zXoNuj5jDyn3dDgPm2XCChacz.BcvLlY3FMK', '081234567805', 1, '2026-11-19 06:48:06', '2026-11-19 06:48:06', NULL),
('01a2067e-3378-70fd-bf55-be73e0a8e3e8', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Budi Santoso (Tenaga Kerja)', 'tenagakerja@durianfarm.test', '$2y$12$eM0J2BfyzX7tOHH5vi4A.umLixroWIY4WMh40Uuhb0CIiQUEuEJ0q', '081234567814', 1, '2026-11-22 20:41:03', '2026-11-22 20:41:03', NULL),
('01a2067e-339e-749b-89ae-850a51d40906', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', '01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', 'Aparatur Pemerintah Desa Cikidang', 'desa@durianfarm.test', '$2y$12$Y7rSlrpM/erXaKSQjJTcQ.7ejPzPJH.nB5Qw0l9I4aFHjjF5NMc7a', '081234567806', 1, '2026-11-22 20:41:03', '2026-11-23 19:20:32', NULL),
('01a21275-c1f0-7f95-855e-cefb0c760c70', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Raihan Hidayat', 'raihanhidayat@test.com', '$2y$12$rJXrJcZtAyL0cxFsLKQtIOFejhwfQhUtoB6N0LihUkIeGDQpn5jnq', NULL, 1, '2026-11-25 04:27:16', '2026-11-25 04:27:16', NULL),
('01a2127e-8d09-7cf9-97bb-a33d37725dd7', '01a1ed5a-067e-7f6c-b894-6d2f44c06a7e', NULL, 'Raihan Ahmad Rahmadhani', 'test123@gmail.com', '$2y$12$iN2SDj804Mc3L4EOALluWutIgovp1Zg258fJsR3fr27oT0TN1LA4m', NULL, 1, '2026-11-25 04:36:53', '2026-11-25 04:36:53', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `user_roles`
--

CREATE TABLE `user_roles` (
  `user_id` char(36) NOT NULL,
  `role_id` char(36) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_roles`
--

INSERT INTO `user_roles` (`user_id`, `role_id`) VALUES
('01a1ed5a-0c02-74fd-b47b-e95e35496d42', '01a1ed5a-0624-7c10-963e-a5511661cc1e'),
('01a1ed5a-0c02-74fd-b47b-e95e35496d42', '01a1ed5a-0656-74f5-8893-355bd1a80946'),
('01a1f410-8834-730e-b635-1dd8fd43fd1d', '01a1ed5a-0624-7c10-963e-a5511661cc1e'),
('01a1f410-8841-7e28-bddb-d6aab81353c0', '01a1ed5a-0656-74f5-8893-355bd1a80946'),
('01a1f410-884b-70e1-a1fd-905b0b92200a', '01a21750-7eb7-7bf7-a846-9ceae0f33fa1'),
('01a1f410-8852-74f1-aaaa-7c50ea43a39c', '01a21750-7ecc-7fa9-bbb8-18812cdb5974'),
('01a1f410-886f-7fef-abef-28b68b425637', '01a21750-7eb7-7bf7-a846-9ceae0f33fa1'),
('01a2067e-3378-70fd-bf55-be73e0a8e3e8', '01a21750-7ecc-7fa9-bbb8-18812cdb5974'),
('01a21275-c1f0-7f95-855e-cefb0c760c70', '01a21750-7eb7-7bf7-a846-9ceae0f33fa1'),
('01a2127e-8d09-7cf9-97bb-a33d37725dd7', '01a21750-7eb7-7bf7-a846-9ceae0f33fa1');

-- --------------------------------------------------------

--
-- Table structure for table `villages`
--

CREATE TABLE `villages` (
  `id` char(36) NOT NULL,
  `name` varchar(150) NOT NULL,
  `village_code` varchar(10) DEFAULT NULL,
  `district` varchar(150) DEFAULT NULL,
  `regency` varchar(150) DEFAULT NULL,
  `province` varchar(150) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `deleted_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `villages`
--

INSERT INTO `villages` (`id`, `name`, `village_code`, `district`, `regency`, `province`, `created_at`, `updated_at`, `deleted_at`) VALUES
('01a1f2e9-b9fd-78b0-91e3-81e35a978177', 'Baseh', '23.01', 'Kedungbanteng', 'Kabupaten Banyumas', 'Jawa Tengah', '2026-11-19 01:26:06', '2026-11-22 22:47:09', NULL),
('01a1f40f-2c8c-7db6-bf4b-b8de4d232bd8', 'Desa Cikidang', '00.02', 'Cikidang', 'Sukabumi', 'Jawa Barat', '2026-11-19 06:46:37', '2026-11-22 22:47:09', NULL),
('01a20695-0013-712b-82c0-e2c2f124724b', 'Baseh', '23.01', 'Kedungbanteng', 'Kabupaten Banyumas', 'Jawa Tengah', '2026-11-22 21:05:57', '2026-11-22 22:47:09', NULL),
('01a20695-5761-7558-aad7-cb67d7d24a1b', 'Baseh', '23.01', 'Kedungbanteng', 'Kabupaten Banyumas', 'Jawa Tengah', '2026-11-22 21:06:20', '2026-11-22 22:47:09', NULL),
('01a206a3-994d-78c4-a288-468e3527c5c5', 'Teluk', '24.07', 'Purwokerto Selatan', 'Kabupaten Banyumas', 'Jawa Tengah', '2026-11-22 21:21:54', '2026-11-22 22:47:09', NULL),
('01a206fa-5541-7f16-8e27-33ae9324333a', 'Ajibarang Kulon', '14.01', 'Ajibarang', 'Kabupaten Banyumas', 'Jawa Tengah', '2026-11-22 22:56:38', '2026-11-22 22:56:56', '2026-11-22 22:56:56'),
('01a21ad9-c86a-710e-b511-227f8c0c7f87', 'Baseeh', '23.15', 'Kedungbanteng', 'Kebumen', 'Jawa Tengah', '2026-11-26 19:33:29', '2026-11-26 19:33:29', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `weather_records`
--

CREATE TABLE `weather_records` (
  `id` char(36) NOT NULL,
  `monitoring_area_id` char(36) DEFAULT NULL,
  `garden_id` char(36) DEFAULT NULL,
  `recorded_at` datetime NOT NULL,
  `temperature_c` decimal(6,2) DEFAULT NULL,
  `humidity_percent` decimal(6,2) DEFAULT NULL,
  `rainfall_mm` decimal(10,2) DEFAULT NULL,
  `wind_speed` decimal(8,2) DEFAULT NULL,
  `weather_condition` varchar(100) DEFAULT NULL,
  `source` varchar(100) DEFAULT NULL,
  `raw_data` longtext DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `activity_photos`
--
ALTER TABLE `activity_photos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_activity_photo` (`activity_type`,`activity_id`),
  ADD KEY `idx_activity_photo_user` (`uploaded_by`),
  ADD KEY `idx_activity_photo_created` (`activity_type`,`created_at`);

--
-- Indexes for table `agricultural_products`
--
ALTER TABLE `agricultural_products`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_product_category` (`category_id`),
  ADD KEY `idx_agricultural_product_active` (`is_active`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_audit_user` (`user_id`),
  ADD KEY `idx_audit_table_record` (`table_name`,`record_id`),
  ADD KEY `idx_audit_created` (`created_at`);

--
-- Indexes for table `blocks`
--
ALTER TABLE `blocks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `village_id` (`village_id`),
  ADD KEY `blocks_requested_by_foreign` (`requested_by`);

--
-- Indexes for table `block_farmers`
--
ALTER TABLE `block_farmers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_block_farmer` (`block_id`,`farmer_id`,`assignment_date`),
  ADD KEY `farmer_id` (`farmer_id`);

--
-- Indexes for table `cache`
--
ALTER TABLE `cache`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_expiration_index` (`expiration`);

--
-- Indexes for table `cache_locks`
--
ALTER TABLE `cache_locks`
  ADD PRIMARY KEY (`key`),
  ADD KEY `cache_locks_expiration_index` (`expiration`);

--
-- Indexes for table `durian_varieties`
--
ALTER TABLE `durian_varieties`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_durian_variety_name` (`name`),
  ADD UNIQUE KEY `uq_durian_variety_code` (`code`),
  ADD KEY `idx_durian_variety_active` (`is_active`);

--
-- Indexes for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  ADD KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`);

--
-- Indexes for table `farmers`
--
ALTER TABLE `farmers`
  ADD PRIMARY KEY (`id`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `fertilization_items`
--
ALTER TABLE `fertilization_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fertilization_item_product` (`product_id`),
  ADD KEY `fertilization_record_id` (`fertilization_record_id`);

--
-- Indexes for table `fertilization_records`
--
ALTER TABLE `fertilization_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fertilization_tree_date` (`tree_id`,`activity_date`),
  ADD KEY `recorded_by` (`recorded_by`),
  ADD KEY `idx_fertilization_date` (`activity_date`);

--
-- Indexes for table `flowering_records`
--
ALTER TABLE `flowering_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_flowering_tree_date` (`tree_id`,`flowering_date`),
  ADD KEY `recorded_by` (`recorded_by`),
  ADD KEY `idx_flowering_date_status` (`flowering_date`,`flowering_status`);

--
-- Indexes for table `fruit_development_records`
--
ALTER TABLE `fruit_development_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_fruit_tree_date` (`tree_id`,`observation_date`),
  ADD KEY `recorded_by` (`recorded_by`),
  ADD KEY `idx_fruit_date_stage` (`observation_date`,`development_stage`);

--
-- Indexes for table `gardens`
--
ALTER TABLE `gardens`
  ADD PRIMARY KEY (`id`),
  ADD KEY `block_id` (`block_id`);

--
-- Indexes for table `garden_farmers`
--
ALTER TABLE `garden_farmers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_garden_farmer` (`garden_id`,`farmer_id`,`assignment_date`),
  ADD KEY `farmer_id` (`farmer_id`);

--
-- Indexes for table `garden_owners`
--
ALTER TABLE `garden_owners`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_garden_owner_period` (`garden_id`,`owner_id`,`start_date`),
  ADD KEY `owner_id` (`owner_id`);

--
-- Indexes for table `harvest_details`
--
ALTER TABLE `harvest_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_harvest_detail_record` (`harvest_record_id`);

--
-- Indexes for table `harvest_records`
--
ALTER TABLE `harvest_records`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_harvest_tree_session` (`session_id`,`tree_id`),
  ADD KEY `idx_harvest_tree` (`tree_id`),
  ADD KEY `idx_harvest_garden` (`garden_id`),
  ADD KEY `session_id` (`session_id`,`garden_id`),
  ADD KEY `tree_id` (`tree_id`,`garden_id`),
  ADD KEY `idx_harvest_garden_created` (`garden_id`,`created_at`);

--
-- Indexes for table `harvest_seasons`
--
ALTER TABLE `harvest_seasons`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_harvest_season_garden` (`id`,`garden_id`),
  ADD KEY `idx_season_garden_dates` (`garden_id`,`start_date`),
  ADD KEY `idx_harvest_season_garden_status` (`garden_id`,`status`);

--
-- Indexes for table `harvest_sessions`
--
ALTER TABLE `harvest_sessions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_harvest_session_garden` (`id`,`garden_id`),
  ADD KEY `idx_harvest_session_date` (`garden_id`,`harvest_date`),
  ADD KEY `season_id` (`season_id`,`garden_id`),
  ADD KEY `recorded_by` (`recorded_by`);

--
-- Indexes for table `iot_devices`
--
ALTER TABLE `iot_devices`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `device_code` (`device_code`),
  ADD KEY `idx_iot_monitoring_area` (`monitoring_area_id`);

--
-- Indexes for table `iot_telemetry`
--
ALTER TABLE `iot_telemetry`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_telemetry_device_time` (`device_id`,`recorded_at`);

--
-- Indexes for table `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `jobs_queue_index` (`queue`);

--
-- Indexes for table `job_batches`
--
ALTER TABLE `job_batches`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `monitoring_areas`
--
ALTER TABLE `monitoring_areas`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_monitoring_garden` (`garden_id`);

--
-- Indexes for table `organizations`
--
ALTER TABLE `organizations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `owners`
--
ALTER TABLE `owners`
  ADD PRIMARY KEY (`id`),
  ADD KEY `owners_user_id_foreign` (`user_id`);

--
-- Indexes for table `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  ADD KEY `personal_access_tokens_expires_at_index` (`expires_at`);

--
-- Indexes for table `product_categories`
--
ALTER TABLE `product_categories`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_product_category_name` (`name`),
  ADD KEY `idx_product_category_active` (`is_active`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`role_id`,`permission_id`),
  ADD KEY `permission_id` (`permission_id`);

--
-- Indexes for table `sessions`
--
ALTER TABLE `sessions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `sessions_user_id_index` (`user_id`),
  ADD KEY `sessions_last_activity_index` (`last_activity`);

--
-- Indexes for table `spraying_items`
--
ALTER TABLE `spraying_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_spraying_item_product` (`product_id`),
  ADD KEY `spraying_record_id` (`spraying_record_id`);

--
-- Indexes for table `spraying_records`
--
ALTER TABLE `spraying_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_spraying_tree_date` (`tree_id`,`activity_date`),
  ADD KEY `recorded_by` (`recorded_by`),
  ADD KEY `idx_spraying_date` (`activity_date`);

--
-- Indexes for table `sync_logs`
--
ALTER TABLE `sync_logs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_sync_transaction` (`client_transaction_id`),
  ADD KEY `idx_sync_user` (`user_id`),
  ADD KEY `idx_sync_entity` (`entity_type`,`entity_id`),
  ADD KEY `idx_sync_status` (`sync_status`);

--
-- Indexes for table `trees`
--
ALTER TABLE `trees`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_tree_code_per_garden` (`garden_id`,`tree_code`),
  ADD UNIQUE KEY `uq_tree_id_garden` (`id`,`garden_id`),
  ADD KEY `idx_tree_variety` (`variety_id`),
  ADD KEY `idx_tree_status` (`status`),
  ADD KEY `idx_trees_garden_status` (`garden_id`,`status`),
  ADD KEY `idx_trees_garden_created` (`garden_id`,`created_at`),
  ADD KEY `idx_tree_identity_number` (`tree_identity_number`);

--
-- Indexes for table `tree_measurements`
--
ALTER TABLE `tree_measurements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_measurement_tree_date` (`tree_id`,`measured_at`),
  ADD KEY `recorded_by` (`recorded_by`),
  ADD KEY `idx_measurement_measured_at` (`measured_at`);

--
-- Indexes for table `tree_qr_codes`
--
ALTER TABLE `tree_qr_codes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `qr_code` (`qr_code`),
  ADD UNIQUE KEY `public_token` (`public_token`),
  ADD UNIQUE KEY `uq_qr_tree` (`tree_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD KEY `idx_users_org_active` (`organization_id`,`is_active`),
  ADD KEY `users_village_id_foreign` (`village_id`);

--
-- Indexes for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `role_id` (`role_id`);

--
-- Indexes for table `villages`
--
ALTER TABLE `villages`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `weather_records`
--
ALTER TABLE `weather_records`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_weather_area_time` (`monitoring_area_id`,`recorded_at`),
  ADD KEY `idx_weather_garden_time` (`garden_id`,`recorded_at`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=80;

--
-- AUTO_INCREMENT for table `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `iot_telemetry`
--
ALTER TABLE `iot_telemetry`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=52;

--
-- AUTO_INCREMENT for table `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `sync_logs`
--
ALTER TABLE `sync_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `activity_photos`
--
ALTER TABLE `activity_photos`
  ADD CONSTRAINT `fk_activity_photo_user` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `agricultural_products`
--
ALTER TABLE `agricultural_products`
  ADD CONSTRAINT `agricultural_products_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `product_categories` (`id`);

--
-- Constraints for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD CONSTRAINT `fk_audit_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `blocks`
--
ALTER TABLE `blocks`
  ADD CONSTRAINT `blocks_ibfk_1` FOREIGN KEY (`village_id`) REFERENCES `villages` (`id`),
  ADD CONSTRAINT `blocks_requested_by_foreign` FOREIGN KEY (`requested_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `block_farmers`
--
ALTER TABLE `block_farmers`
  ADD CONSTRAINT `block_farmers_ibfk_1` FOREIGN KEY (`block_id`) REFERENCES `blocks` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `block_farmers_ibfk_2` FOREIGN KEY (`farmer_id`) REFERENCES `farmers` (`id`);

--
-- Constraints for table `farmers`
--
ALTER TABLE `farmers`
  ADD CONSTRAINT `farmers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `fertilization_items`
--
ALTER TABLE `fertilization_items`
  ADD CONSTRAINT `fertilization_items_ibfk_1` FOREIGN KEY (`fertilization_record_id`) REFERENCES `fertilization_records` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fertilization_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `agricultural_products` (`id`);

--
-- Constraints for table `fertilization_records`
--
ALTER TABLE `fertilization_records`
  ADD CONSTRAINT `fertilization_records_ibfk_1` FOREIGN KEY (`tree_id`) REFERENCES `trees` (`id`),
  ADD CONSTRAINT `fertilization_records_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `flowering_records`
--
ALTER TABLE `flowering_records`
  ADD CONSTRAINT `flowering_records_ibfk_1` FOREIGN KEY (`tree_id`) REFERENCES `trees` (`id`),
  ADD CONSTRAINT `flowering_records_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `fruit_development_records`
--
ALTER TABLE `fruit_development_records`
  ADD CONSTRAINT `fruit_development_records_ibfk_1` FOREIGN KEY (`tree_id`) REFERENCES `trees` (`id`),
  ADD CONSTRAINT `fruit_development_records_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `gardens`
--
ALTER TABLE `gardens`
  ADD CONSTRAINT `gardens_ibfk_1` FOREIGN KEY (`block_id`) REFERENCES `blocks` (`id`);

--
-- Constraints for table `garden_farmers`
--
ALTER TABLE `garden_farmers`
  ADD CONSTRAINT `garden_farmers_ibfk_1` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `garden_farmers_ibfk_2` FOREIGN KEY (`farmer_id`) REFERENCES `farmers` (`id`);

--
-- Constraints for table `garden_owners`
--
ALTER TABLE `garden_owners`
  ADD CONSTRAINT `garden_owners_ibfk_1` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `garden_owners_ibfk_2` FOREIGN KEY (`owner_id`) REFERENCES `owners` (`id`);

--
-- Constraints for table `harvest_details`
--
ALTER TABLE `harvest_details`
  ADD CONSTRAINT `fk_harvest_detail_record` FOREIGN KEY (`harvest_record_id`) REFERENCES `harvest_records` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `harvest_records`
--
ALTER TABLE `harvest_records`
  ADD CONSTRAINT `harvest_records_ibfk_1` FOREIGN KEY (`session_id`,`garden_id`) REFERENCES `harvest_sessions` (`id`, `garden_id`),
  ADD CONSTRAINT `harvest_records_ibfk_2` FOREIGN KEY (`tree_id`,`garden_id`) REFERENCES `trees` (`id`, `garden_id`);

--
-- Constraints for table `harvest_seasons`
--
ALTER TABLE `harvest_seasons`
  ADD CONSTRAINT `harvest_seasons_ibfk_1` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`);

--
-- Constraints for table `harvest_sessions`
--
ALTER TABLE `harvest_sessions`
  ADD CONSTRAINT `harvest_sessions_ibfk_1` FOREIGN KEY (`season_id`,`garden_id`) REFERENCES `harvest_seasons` (`id`, `garden_id`),
  ADD CONSTRAINT `harvest_sessions_ibfk_2` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`),
  ADD CONSTRAINT `harvest_sessions_ibfk_3` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `iot_devices`
--
ALTER TABLE `iot_devices`
  ADD CONSTRAINT `fk_iot_device_area` FOREIGN KEY (`monitoring_area_id`) REFERENCES `monitoring_areas` (`id`);

--
-- Constraints for table `iot_telemetry`
--
ALTER TABLE `iot_telemetry`
  ADD CONSTRAINT `fk_telemetry_device` FOREIGN KEY (`device_id`) REFERENCES `iot_devices` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `monitoring_areas`
--
ALTER TABLE `monitoring_areas`
  ADD CONSTRAINT `monitoring_areas_ibfk_1` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `owners`
--
ALTER TABLE `owners`
  ADD CONSTRAINT `owners_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `spraying_items`
--
ALTER TABLE `spraying_items`
  ADD CONSTRAINT `spraying_items_ibfk_1` FOREIGN KEY (`spraying_record_id`) REFERENCES `spraying_records` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `spraying_items_ibfk_2` FOREIGN KEY (`product_id`) REFERENCES `agricultural_products` (`id`);

--
-- Constraints for table `spraying_records`
--
ALTER TABLE `spraying_records`
  ADD CONSTRAINT `spraying_records_ibfk_1` FOREIGN KEY (`tree_id`) REFERENCES `trees` (`id`),
  ADD CONSTRAINT `spraying_records_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `sync_logs`
--
ALTER TABLE `sync_logs`
  ADD CONSTRAINT `fk_sync_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `trees`
--
ALTER TABLE `trees`
  ADD CONSTRAINT `trees_ibfk_1` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`),
  ADD CONSTRAINT `trees_ibfk_2` FOREIGN KEY (`variety_id`) REFERENCES `durian_varieties` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `tree_measurements`
--
ALTER TABLE `tree_measurements`
  ADD CONSTRAINT `tree_measurements_ibfk_1` FOREIGN KEY (`tree_id`) REFERENCES `trees` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `tree_measurements_ibfk_2` FOREIGN KEY (`recorded_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `tree_qr_codes`
--
ALTER TABLE `tree_qr_codes`
  ADD CONSTRAINT `fk_qr_tree` FOREIGN KEY (`tree_id`) REFERENCES `trees` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `fk_users_organization` FOREIGN KEY (`organization_id`) REFERENCES `organizations` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `users_village_id_foreign` FOREIGN KEY (`village_id`) REFERENCES `villages` (`id`) ON DELETE SET NULL;

--
-- Constraints for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `weather_records`
--
ALTER TABLE `weather_records`
  ADD CONSTRAINT `fk_weather_garden` FOREIGN KEY (`garden_id`) REFERENCES `gardens` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_weather_monitoring_area` FOREIGN KEY (`monitoring_area_id`) REFERENCES `monitoring_areas` (`id`) ON DELETE SET NULL;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

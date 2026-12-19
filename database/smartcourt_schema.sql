-- ============================================================================
-- Smart Court Management System — MySQL 8.0 Schema (CMP436 - HUTECH)
-- File: database/smartcourt_schema.sql
-- Purpose: Dedicated sports court booking schema (separate from legacy my_store)
-- Features:
--   - Anti double-booking UNIQUE index on active court slot bookings
--   - Atomic slot_holds fallback table alongside Redis SET NX EX 300 locking
--   - Normalized clubs, courts, bookings, payments, wallet, matches, coaches
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `smart_court`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `smart_court`;

-- 1. Users (player | staff | owner | admin)
CREATE TABLE IF NOT EXISTS `users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `avatar_url` VARCHAR(500) DEFAULT NULL,
  `role` ENUM('player', 'staff', 'owner', 'admin') NOT NULL DEFAULT 'player',
  `vpr_rating` DECIMAL(3,2) NOT NULL DEFAULT 3.00,
  `level_title` VARCHAR(60) NOT NULL DEFAULT 'Novice Member',
  `matches_played` INT UNSIGNED NOT NULL DEFAULT 0,
  `win_rate` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `wallet_balance` DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_users_email` (`email`),
  CONSTRAINT `chk_wallet_non_negative` CHECK (`wallet_balance` >= 0),
  CONSTRAINT `chk_vpr_range` CHECK (`vpr_rating` BETWEEN 1.00 AND 7.00)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Clubs (Branches)
CREATE TABLE IF NOT EXISTS `clubs` (
  `id` VARCHAR(40) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `address` VARCHAR(255) NOT NULL,
  `city` VARCHAR(80) NOT NULL,
  `hotline` VARCHAR(30) DEFAULT NULL,
  `operating_hours` VARCHAR(120) DEFAULT '05:00 - 23:30',
  `image_url` VARCHAR(500) DEFAULT NULL,
  `rating` DECIMAL(2,1) NOT NULL DEFAULT 5.0,
  `latitude` DECIMAL(10,7) DEFAULT NULL,
  `longitude` DECIMAL(10,7) DEFAULT NULL,
  `amenities_json` JSON DEFAULT NULL,
  `owner_id` BIGINT UNSIGNED DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_clubs_city` (`city`),
  CONSTRAINT `fk_clubs_owner` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Courts
CREATE TABLE IF NOT EXISTS `courts` (
  `id` VARCHAR(40) NOT NULL,
  `club_id` VARCHAR(40) NOT NULL,
  `name` VARCHAR(160) NOT NULL,
  `court_type` ENUM('indoor', 'outdoor', 'panoramic') NOT NULL DEFAULT 'indoor',
  `surface` VARCHAR(160) DEFAULT NULL,
  `price_per_hour` DECIMAL(12,2) NOT NULL,
  `dimensions` VARCHAR(100) DEFAULT NULL,
  `lighting` VARCHAR(120) DEFAULT NULL,
  `glass_thickness` VARCHAR(120) DEFAULT NULL,
  `features_json` JSON DEFAULT NULL,
  `is_maintenance` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_courts_club` (`club_id`),
  CONSTRAINT `fk_courts_club` FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Slot Hold Locks (DB atomic fallback/audit mirror of Redis SET NX EX 300)
CREATE TABLE IF NOT EXISTS `slot_holds` (
  `slot_key` VARCHAR(120) NOT NULL,
  `court_id` VARCHAR(40) NOT NULL,
  `booking_date` DATE NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `lock_token` CHAR(36) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`slot_key`),
  KEY `idx_holds_expires` (`expires_at`),
  KEY `idx_holds_court_date` (`court_id`, `booking_date`),
  CONSTRAINT `fk_holds_court` FOREIGN KEY (`court_id`) REFERENCES `courts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_holds_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Bookings (with active-slot UNIQUE guard against double booking!)
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` VARCHAR(40) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `club_id` VARCHAR(40) NOT NULL,
  `court_id` VARCHAR(40) NOT NULL,
  `booking_date` DATE NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `total_price` DECIMAL(12,2) NOT NULL,
  `discount_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `coupon_code` VARCHAR(40) DEFAULT NULL,
  `payment_method` ENUM('wallet', 'momo', 'vnpay', 'bank_transfer', 'cash') NOT NULL,
  `payment_status` ENUM('pending', 'paid', 'checked_in', 'completed', 'cancelled', 'refunded') NOT NULL DEFAULT 'pending',
  `source_channel` ENUM('app', 'walk_in', 'zalo', 'phone') NOT NULL DEFAULT 'app',
  `qr_code_token` VARCHAR(120) NOT NULL,
  `checked_in_at` DATETIME DEFAULT NULL,
  `checked_in_by` BIGINT UNSIGNED DEFAULT NULL,
  `refund_amount` DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  `cancelled_at` DATETIME DEFAULT NULL,
  `cancel_reason` VARCHAR(255) DEFAULT NULL,
  `active_slot_key` VARCHAR(120) GENERATED ALWAYS AS (
    CASE
      WHEN `payment_status` IN ('pending', 'paid', 'checked_in', 'completed')
      THEN CONCAT(`court_id`, '_', `booking_date`, '_', DATE_FORMAT(`start_time`, '%H%i'))
      ELSE NULL
    END
  ) STORED,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_active_slot_key` (`active_slot_key`),
  UNIQUE KEY `uniq_qr_token` (`qr_code_token`),
  KEY `idx_bookings_user` (`user_id`, `created_at`),
  KEY `idx_bookings_court_date` (`court_id`, `booking_date`),
  CONSTRAINT `fk_bookings_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_bookings_club` FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`),
  CONSTRAINT `fk_bookings_court` FOREIGN KEY (`court_id`) REFERENCES `courts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Payment Gateway Transactions (idempotent webhook processing)
CREATE TABLE IF NOT EXISTS `payments` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `transaction_code` VARCHAR(80) NOT NULL,
  `booking_id` VARCHAR(40) DEFAULT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `provider` ENUM('wallet', 'momo', 'vnpay', 'vietqr', 'cash') NOT NULL,
  `amount` DECIMAL(12,2) NOT NULL,
  `status` ENUM('pending', 'paid', 'failed', 'expired', 'refunded') NOT NULL DEFAULT 'pending',
  `provider_ref` VARCHAR(120) DEFAULT NULL,
  `raw_payload` JSON DEFAULT NULL,
  `expires_at` DATETIME NOT NULL,
  `paid_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tx_code` (`transaction_code`),
  KEY `idx_payments_booking` (`booking_id`),
  CONSTRAINT `fk_payments_booking` FOREIGN KEY (`booking_id`) REFERENCES `bookings` (`id`) ON DELETE SET NULL,
  CONSTRAINT `fk_payments_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Wallet Transactions (Immutable Ledger)
CREATE TABLE IF NOT EXISTS `wallet_transactions` (
  `id` VARCHAR(40) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `tx_type` ENUM('topup', 'payment', 'refund') NOT NULL,
  `amount` DECIMAL(14,2) NOT NULL,
  `balance_after` DECIMAL(14,2) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `payment_method` VARCHAR(60) NOT NULL,
  `ref_booking_id` VARCHAR(40) DEFAULT NULL,
  `status` ENUM('success', 'failed', 'pending') NOT NULL DEFAULT 'success',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_wallet_user_time` (`user_id`, `created_at`),
  CONSTRAINT `fk_wallet_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Open Matches & Match Players
CREATE TABLE IF NOT EXISTS `matches` (
  `id` VARCHAR(40) NOT NULL,
  `host_user_id` BIGINT UNSIGNED NOT NULL,
  `club_id` VARCHAR(40) NOT NULL,
  `court_id` VARCHAR(40) NOT NULL,
  `match_date` DATE NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `required_rating_min` DECIMAL(3,2) NOT NULL DEFAULT 2.50,
  `required_rating_max` DECIMAL(3,2) NOT NULL DEFAULT 4.50,
  `price_per_player` DECIMAL(12,2) NOT NULL,
  `invite_code` VARCHAR(20) NOT NULL,
  `status` ENUM('open', 'full', 'in_progress', 'completed', 'cancelled') NOT NULL DEFAULT 'open',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_match_invite` (`invite_code`),
  KEY `idx_matches_date_status` (`match_date`, `status`),
  CONSTRAINT `fk_matches_host` FOREIGN KEY (`host_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_matches_club` FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`),
  CONSTRAINT `fk_matches_court` FOREIGN KEY (`court_id`) REFERENCES `courts` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `match_players` (
  `match_id` VARCHAR(40) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `position` TINYINT UNSIGNED NOT NULL,
  `is_paid` TINYINT(1) NOT NULL DEFAULT 0,
  `joined_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`match_id`, `user_id`),
  UNIQUE KEY `uniq_match_position` (`match_id`, `position`),
  CONSTRAINT `chk_match_pos` CHECK (`position` BETWEEN 1 AND 4),
  CONSTRAINT `fk_mp_match` FOREIGN KEY (`match_id`) REFERENCES `matches` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_mp_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Coaches & Coaching Bookings
CREATE TABLE IF NOT EXISTS `coaches` (
  `id` VARCHAR(40) NOT NULL,
  `full_name` VARCHAR(120) NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `email` VARCHAR(160) DEFAULT NULL,
  `avatar_url` VARCHAR(500) DEFAULT NULL,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  `review_count` INT UNSIGNED NOT NULL DEFAULT 0,
  `experience_years` TINYINT UNSIGNED NOT NULL DEFAULT 1,
  `price_per_session` DECIMAL(12,2) NOT NULL,
  `bio` TEXT,
  `specialties_json` JSON DEFAULT NULL,
  `available_days_json` JSON DEFAULT NULL,
  `available_slots_json` JSON DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `coaching_bookings` (
  `id` VARCHAR(40) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `coach_id` VARCHAR(40) NOT NULL,
  `club_id` VARCHAR(40) NOT NULL,
  `session_date` DATE NOT NULL,
  `time_slot` VARCHAR(40) NOT NULL,
  `total_price` DECIMAL(12,2) NOT NULL,
  `payment_method` ENUM('wallet', 'momo', 'vnpay', 'bank_transfer', 'cash') NOT NULL,
  `payment_status` ENUM('pending', 'paid', 'cancelled') NOT NULL DEFAULT 'pending',
  `notes` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_cb_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_cb_coach` FOREIGN KEY (`coach_id`) REFERENCES `coaches` (`id`),
  CONSTRAINT `fk_cb_club` FOREIGN KEY (`club_id`) REFERENCES `clubs` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Coupons, Reviews & Notifications
CREATE TABLE IF NOT EXISTS `coupons` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(40) NOT NULL,
  `discount_type` ENUM('fixed', 'percentage') NOT NULL,
  `discount_value` DECIMAL(12,2) NOT NULL,
  `max_discount` DECIMAL(12,2) DEFAULT NULL,
  `expiry_date` DATE DEFAULT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_coupon_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `reviews` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `target_type` ENUM('club', 'coach') NOT NULL,
  `target_id` VARCHAR(40) NOT NULL,
  `booking_id` VARCHAR(40) DEFAULT NULL,
  `rating` TINYINT UNSIGNED NOT NULL,
  `comment` TEXT,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reviews_target` (`target_type`, `target_id`),
  CONSTRAINT `chk_review_rating` CHECK (`rating` BETWEEN 1 AND 5),
  CONSTRAINT `fk_reviews_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` VARCHAR(40) NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `title_en` VARCHAR(160) DEFAULT NULL,
  `message` TEXT NOT NULL,
  `message_en` TEXT,
  `notif_type` ENUM('system', 'booking', 'match', 'wallet', 'maintenance') NOT NULL DEFAULT 'system',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user_read` (`user_id`, `is_read`, `created_at`),
  CONSTRAINT `fk_notif_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- Seed Data (matches SmartCourtManagementSystem/constants/mockData.ts)
-- ============================================================================
INSERT IGNORE INTO `clubs` (`id`, `name`, `address`, `city`, `hotline`, `rating`, `image_url`) VALUES
  ('club_td', 'Infinity Padel - Thảo Điền Club', '189 Nguyễn Văn Hưởng, P. Thảo Điền, TP. Thủ Đức', 'Hồ Chí Minh', '0908 189 189', 4.9, 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=800'),
  ('club_ap', 'Infinity Padel - An Phú Arena', '26 Mai Chí Thọ, P. An Phú, TP. Thủ Đức', 'Hồ Chí Minh', '0908 262 626', 4.8, 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?w=800'),
  ('club_dn', 'Infinity Padel - Mỹ Khê Beach Club', '286 Võ Nguyên Giáp, P. Phước Mỹ, Q. Sơn Trà', 'Đà Nẵng', '0908 286 286', 5.0, 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?w=800');

INSERT IGNORE INTO `courts` (`id`, `club_id`, `name`, `court_type`, `surface`, `price_per_hour`) VALUES
  ('court_td_1', 'club_td', 'Sân 1 - Center Panoramic Court', 'panoramic', 'Mondo Supercourt XN', 420000),
  ('court_td_2', 'club_td', 'Sân 2 - Indoor Pro Court', 'indoor', 'Mondo Supercourt XN', 390000),
  ('court_td_3', 'club_td', 'Sân 3 - Outdoor Rooftop Court', 'outdoor', 'Mondo Turf', 340000),
  ('court_ap_1', 'club_ap', 'Sân AP1 - An Phú Center Panoramic', 'panoramic', 'Mondo Supercourt XN', 430000),
  ('court_ap_2', 'club_ap', 'Sân AP2 - Covered Dome 1', 'indoor', 'Mondo Supercourt XN', 380000),
  ('court_dn_1', 'club_dn', 'Sân MK1 - Ocean View Panoramic', 'panoramic', 'Mondo Supercourt XN', 440000),
  ('court_dn_2', 'club_dn', 'Sân MK2 - Beachside Covered Arena', 'indoor', 'Mondo Supercourt XN', 380000);

INSERT IGNORE INTO `coupons` (`code`, `discount_type`, `discount_value`, `max_discount`, `expiry_date`) VALUES
  ('PADELNEW10', 'percentage', 10.00, 50000.00, '2027-12-31'),
  ('GIAM50K', 'fixed', 50000.00, NULL, '2027-12-31');

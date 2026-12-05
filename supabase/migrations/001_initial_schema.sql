-- ============================================================
-- SNACKCHAT ~SRN
-- Existing database protection
-- ============================================================

-- IMPORTANT:
-- This project already has existing Supabase tables.
-- Do not recreate or reset them.
-- Do not delete historical orders.
--
-- Schema updates are handled by:
-- 001_menu_compatibility.sql
-- 002_seed_menu.sql
-- 003_order_functions.sql

SELECT 'SNACKCHAT existing database preserved.' AS status;
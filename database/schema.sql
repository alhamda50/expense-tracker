-- =============================================
-- Personal Expense Tracker — Database Schema
-- MySQL 8.x compatible
-- =============================================

CREATE DATABASE IF NOT EXISTS expense_tracker
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE expense_tracker;

-- =============================================
-- Expenses Table
-- =============================================
CREATE TABLE IF NOT EXISTS expenses (
    id            INT UNSIGNED       AUTO_INCREMENT PRIMARY KEY,
    title         VARCHAR(100)       NOT NULL,
    amount        DECIMAL(12,2)      NOT NULL,
    category      ENUM('Food','Transport','Shopping','Bills','Entertainment','Other') NOT NULL,
    expense_date  DATE               NOT NULL,
    note          VARCHAR(500)       DEFAULT NULL,
    created_at    TIMESTAMP          NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    -- Constraints
    CONSTRAINT chk_amount_positive CHECK (amount > 0),
    CONSTRAINT chk_title_length CHECK (CHAR_LENGTH(title) >= 2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- Indexes for query performance
-- =============================================

-- Primary sort: expenses listed by date descending
CREATE INDEX idx_expense_date ON expenses (expense_date DESC);

-- Category filter lookups
CREATE INDEX idx_category ON expenses (category);

-- Default sort fallback
CREATE INDEX idx_created_at ON expenses (created_at DESC);

-- Composite: combined category + date range queries (most common filter combo)
CREATE INDEX idx_category_date ON expenses (category, expense_date DESC);

-- Fulltext search index
CREATE FULLTEXT INDEX idx_search ON expenses (title, note);

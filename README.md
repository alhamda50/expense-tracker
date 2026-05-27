# Expense Tracker

A premium, full-featured personal expense tracking application built with Core PHP, MySQL, and Vanilla JavaScript. Features a stunning dark glassmorphism UI, real-time filtering, database pagination, and monthly analytics.

## Features

- **Expense Management**: Add, view, edit, and delete expenses effortlessly.
- **Analytics Dashboard**: View monthly summaries with visual category breakdowns. Includes an intuitive native month-picker to navigate historical data.
- **Advanced Filtering**: Filter by category, date range, and high-performance FULLTEXT search. Filters are reflected in the URL for easy sharing.
- **High Performance**: Built with zero dependencies. Features server-side pagination (30 items/page), optimized PDO prepared statements, and native ES6 JS modules.
- **Premium UI/UX**: Fully responsive dark theme with smooth animations, native tooltips for long text, and graceful inline form validation.

## Prerequisites

- **PHP 8.0+** (with PDO MySQL extension enabled)
- **MySQL 8.0+** (or MariaDB 10.5+)

## Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Expense-tracker
   ```

2. **Configure environment**
   Create a copy of the example environment file:
   ```bash
   cp .env.example .env
   ```
   Open `.env` and update the database credentials to match your local MySQL setup.

3. **Set up the database**
   Import the database schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   *(Optional) Import sample seed data to test the application:*
   ```bash
   mysql -u root -p < database/seed.sql
   ```

4. **Start the development server**
   ```bash
   php -S localhost:8000 -t public
   ```

5. **View the application**
   Open your browser and navigate to `http://localhost:8000`

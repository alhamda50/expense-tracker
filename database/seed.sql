-- =============================================
-- Seed Data — Realistic sample expenses
-- =============================================

USE expense_tracker;

INSERT INTO expenses (title, amount, category, expense_date, note) VALUES
-- May 2026 expenses
('Morning Coffee', 180.00, 'Food', '2026-05-27', 'Starbucks caramel latte'),
('Uber to Office', 350.00, 'Transport', '2026-05-27', 'Peak hour surge pricing'),
('Grocery Shopping', 2450.50, 'Food', '2026-05-26', 'Weekly groceries from BigBasket'),
('Netflix Subscription', 649.00, 'Entertainment', '2026-05-25', 'Monthly premium plan'),
('Electricity Bill', 1820.00, 'Bills', '2026-05-24', 'May month electricity'),
('New Headphones', 3499.00, 'Shopping', '2026-05-23', 'Sony WH-1000XM5'),
('Lunch with Team', 890.00, 'Food', '2026-05-22', 'Pizza at Dominos'),
('Metro Card Recharge', 500.00, 'Transport', '2026-05-21', 'Monthly metro pass'),
('Phone Case', 599.00, 'Shopping', '2026-05-20', 'Spigen case from Amazon'),
('Internet Bill', 999.00, 'Bills', '2026-05-19', 'Airtel fiber monthly'),
('Movie Tickets', 750.00, 'Entertainment', '2026-05-18', 'Mission Impossible — 2 tickets'),
('Dinner Date', 2200.00, 'Food', '2026-05-17', 'Italian restaurant'),
('Petrol Fill-up', 1500.00, 'Transport', '2026-05-16', 'Full tank'),
('Gym Membership', 2500.00, 'Bills', '2026-05-15', 'Monthly gym fee'),
('Book Purchase', 450.00, 'Shopping', '2026-05-14', 'Atomic Habits by James Clear'),

-- April 2026 expenses (for month comparison)
('Swiggy Order', 380.00, 'Food', '2026-04-28', 'Late night biryani'),
('Ola Ride', 275.00, 'Transport', '2026-04-25', 'Airport drop'),
('Amazon Prime', 1499.00, 'Entertainment', '2026-04-20', 'Annual subscription'),
('Water Purifier Service', 800.00, 'Bills', '2026-04-15', 'Annual maintenance'),
('Running Shoes', 4999.00, 'Shopping', '2026-04-10', 'Nike Air Zoom Pegasus'),

-- Additional 15 expenses to test pagination
('Pharmacy', 320.00, 'Other', '2026-05-13', 'Vitamins and pain killers'),
('Train Ticket', 850.00, 'Transport', '2026-05-12', 'Weekend trip to native'),
('Gift for Friend', 1200.00, 'Shopping', '2026-05-11', 'Birthday gift for Alex'),
('House Cleaning', 1000.00, 'Bills', '2026-05-10', 'Monthly deep clean'),
('Concert Ticket', 2500.00, 'Entertainment', '2026-05-09', 'Coldplay tribute band'),
('Snacks', 150.00, 'Food', '2026-05-08', 'Chips and cola'),
('Car Wash', 400.00, 'Transport', '2026-05-07', 'Full interior and exterior wash'),
('Haircut', 500.00, 'Other', '2026-05-06', 'Salon visit'),
('Magazine Subscription', 300.00, 'Entertainment', '2026-05-05', 'Tech magazine annual'),
('Dog Food', 800.00, 'Food', '2026-05-04', 'Pedigree dry food 3kg'),
('Stationery', 250.00, 'Shopping', '2026-05-03', 'Notebooks and pens'),
('Water Bill', 600.00, 'Bills', '2026-05-02', 'April water usage'),
('Bus Pass', 450.00, 'Transport', '2026-05-01', 'Monthly city bus pass'),
('Ice Cream', 120.00, 'Food', '2026-04-30', 'Late night craving'),
('Board Game', 1500.00, 'Entertainment', '2026-04-29', 'Catan board game');

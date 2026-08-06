-- ==========================================
-- DIVI'S ECO STAY - DATABASE SCHEMA & SEED
-- Execute this SQL script in your Supabase SQL Editor.
-- ==========================================

-- Enable UUID generation extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    check_in DATE NOT NULL,
    check_out DATE NOT NULL,
    guests INTEGER NOT NULL,
    special_requests TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Realtime replication for bookings
alter publication supabase_realtime add table bookings;

-- 2. GALLERY TABLE
CREATE TABLE IF NOT EXISTS gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    image_url TEXT NOT NULL UNIQUE,
    caption TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. REVIEWS TABLE
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reviewer_name TEXT NOT NULL,
    rating INTEGER DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    is_approved BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. FAQS TABLE
CREATE TABLE IF NOT EXISTS faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. PRICING TABLE
CREATE TABLE IF NOT EXISTS pricing (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stay_type TEXT NOT NULL,
    price TEXT NOT NULL,
    details TEXT,
    display_order INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- ==========================================
-- SEED DATA
-- ==========================================

-- Clear existing data if any (optional)
TRUNCATE TABLE gallery, reviews, faqs, pricing CASCADE;

-- Seed Gallery Images
INSERT INTO gallery (image_url, caption, display_order) VALUES
('IMG_0913.JPG', 'Cozy farm stay view', 1),
('IMG_0916.JPG', 'Lush green pathway', 2),
('IMG_0918.JPG', 'Swimming pool area', 3),
('IMG_0915.JPG', 'Outdoor sitting area', 4),
('IMG_0911.JPG', 'Garden night view', 5),
('IMG_0930.JPG', 'Comfortable bedrooms', 6),
('IMG_0909.JPG', 'Entrance view', 7),
('IMG_0910.JPG', 'Lawn view', 8),
('IMG_0912.JPG', 'Pool side dining', 9),
('IMG_0914.JPG', 'Beautiful landscaping', 10),
('IMG_0917.JPG', 'Verandah lounge', 11),
('IMG_0919.JPG', 'Hammocks in trees', 12),
('IMG_0920.JPG', 'Campfire setup', 13),
('IMG_0921.JPG', 'Farm stay balcony', 14),
('IMG_0922.JPG', 'Sunset nature view', 15),
('IMG_0923.JPG', 'Spacious lawns', 16),
('IMG_0924.JPG', 'Deluxe bedroom room', 17),
('IMG_0925.JPG', 'Modern washroom', 18),
('IMG_0926.JPG', 'Kitchen and dining', 19),
('IMG_0927.JPG', 'Indoor games lobby', 20),
('IMG_0928.JPG', 'Greenery all around', 21),
('IMG_0929.JPG', 'Eco stay signage', 22)
ON CONFLICT (image_url) DO UPDATE SET display_order = EXCLUDED.display_order, caption = EXCLUDED.caption;

-- Seed FAQ Items
INSERT INTO faqs (question, answer, display_order) VALUES
('Is parking available?', 'Yes, parking is available.', 10),
('Can outside food be brought?', 'Yes.', 20),
('Is the swimming pool private?', 'Yes.', 30),
('Is advance booking required?', 'Yes, advance booking is recommended.', 40);

-- Seed Customer Reviews
INSERT INTO reviews (reviewer_name, rating, comment, is_approved) VALUES
('Rahul', 5, 'Amazing place to relax with family. Highly recommended!', true),
('Priya', 5, 'Beautiful location, delicious food and clean swimming pool.', true);

-- Seed Default Pricing/Rates
INSERT INTO pricing (stay_type, price, details, display_order) VALUES
('Day Outing', '₹1,500 / person', 'Access to swimming pool, lunch, high tea, indoor games. Timing: 10 AM to 6 PM.', 10),
('Overnight Stay (Weekday)', '₹10,000 / night', 'Up to 10 guests. Fully equipped rooms, private pool access, campfire setup.', 20),
('Overnight Stay (Weekend)', '₹12,000 / night', 'Up to 10 guests. Fully equipped rooms, private pool access, campfire setup.', 30);

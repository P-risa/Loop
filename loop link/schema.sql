-- ==========================================
-- LOOPLINK - CLOUDFLARE D1 DATABASE SCHEMA
-- ==========================================

-- 1. Users & Profiles Table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL DEFAULT 'business', -- 'business' | 'farmer' | 'tourist'
    bank_name TEXT,
    bank_number TEXT,
    account_name TEXT,
    points INTEGER DEFAULT 350,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Food Waste Listings Table (โรงแรม/ร้านค้า)
CREATE TABLE IF NOT EXISTS listings (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    vendor TEXT NOT NULL,
    category TEXT NOT NULL, -- 'veggie' | 'grain' | 'mixed' | 'raw'
    weight REAL NOT NULL,
    price_per_kg REAL NOT NULL,
    pickup_hours INTEGER DEFAULT 12,
    location TEXT NOT NULL,
    lat REAL NOT NULL,
    lng REAL NOT NULL,
    description TEXT,
    status TEXT NOT NULL DEFAULT 'available', -- 'available' | 'reserved' | 'completed'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. Farmer Purchases Table (ประวัติการสั่งซื้อเกษตรกร)
CREATE TABLE IF NOT EXISTS purchases (
    id TEXT PRIMARY KEY,
    listing_id TEXT NOT NULL,
    farmer_name TEXT NOT NULL,
    title TEXT NOT NULL,
    vendor TEXT NOT NULL,
    weight REAL NOT NULL,
    total_price REAL NOT NULL,
    location TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending' | 'completed'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (listing_id) REFERENCES listings(id)
);

-- 4. Tourist Zero-Waste Trips Table
CREATE TABLE IF NOT EXISTS tourist_trips (
    id TEXT PRIMARY KEY,
    user_name TEXT NOT NULL,
    location TEXT NOT NULL,
    items_in TEXT NOT NULL,
    items_out TEXT NOT NULL,
    result TEXT NOT NULL,
    points_earned INTEGER DEFAULT 150,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 5. Redeemed Coupons Table
CREATE TABLE IF NOT EXISTS coupons (
    id TEXT PRIMARY KEY,
    user_name TEXT NOT NULL,
    title TEXT NOT NULL,
    vendor TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Seed Initial Demo Data into Cloudflare D1
INSERT OR IGNORE INTO listings (id, title, vendor, category, weight, price_per_kg, pickup_hours, location, lat, lng, description, status)
VALUES 
('w-101', '🥦 เศษผักสดและเปลือกผลไม้อินทรีย์ (12 กก.)', 'โรงแรมเซ็นทารากรุ๊ป สุขุมวิท 24', 'veggie', 12, 10, 12, '99/1 ถ.สุขุมวิท 24 เขตคลองเตย กรุงเทพฯ', 13.7290, 100.5670, 'เศษผักสลัด เปลือกแตงโม ส้ม ล้างสะอาดไม่มีพลาสติก', 'available'),
('w-102', '🌾 เศษขอบขนมปังและเศษแป้งเบเกอรี่ประจำวัน (25 กก.)', 'ห้างสรรพสินค้าเอ็มควอเทียร์', 'grain', 25, 8, 4, '622 ถ.สุขุมวิท เขตวัฒนา กรุงเทพฯ', 13.7315, 100.5695, 'เศษแป้งสาลี ขอบขนมปังอบสด ไม่เสีย สดใหม่ทุกวัน', 'available'),
('w-103', '🥩 เศษอาหารรวมห้องครัวเตรียมวัตถุดิบ (40 กก.)', 'ร้านอาหารครัวสวนแก้ว (บางนา)', 'raw', 40, 6, 24, '45 ถ.บางนา-ตราด เขตบางนา กรุงเทพฯ', 13.6690, 100.6200, 'เศษหัวปลา เศษผักจากการตัดแต่ง ทำก๊าซชีวภาพได้ดีมาก', 'available');

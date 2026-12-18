-- =============================================================================
-- SE KOST — SKEMA DATABASE SUPABASE & KEAMANAN TRANSAKSI (POSTGRESQL + RLS)
-- Salin seluruh isi file ini ke Supabase Dashboard -> SQL Editor -> New Query
-- =============================================================================

-- 1. Ekstensi UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Enum Status yang Ketat
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('customer', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE room_status AS ENUM ('Tersedia', 'Ditahan', 'Terisi', 'Perbaikan');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

ALTER TYPE room_status ADD VALUE IF NOT EXISTS 'Perbaikan';

DO $$ BEGIN
  CREATE TYPE booking_status AS ENUM (
    'Menunggu Pembayaran',
    'Menunggu Persetujuan',
    'Disetujui',
    'Ditolak',
    'Kedaluwarsa'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM (
    'Belum Bayar',
    'Lunas',
    'Kedaluwarsa',
    'Gagal'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- 3. Tabel Profil Pengguna (terhubung ke auth.users Supabase)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT DEFAULT '',
  emergency_contact TEXT DEFAULT '',
  role user_role NOT NULL DEFAULT 'customer',
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger otomatis membuat profil saat user daftar
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
SET row_security = off
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(COALESCE(NEW.email, 'pengguna'), '@', 1)),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'phone', ''),
    'customer' -- Role selalu customer secara default demi keamanan
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Pastikan user yang sudah terlanjur dibuat sebelum SQL ini dijalankan tetap masuk ke profiles
INSERT INTO public.profiles (id, full_name, email, phone, role)
SELECT
  id,
  COALESCE(raw_user_meta_data->>'full_name', split_part(COALESCE(email, 'pengguna'), '@', 1)),
  COALESCE(email, ''),
  COALESCE(raw_user_meta_data->>'phone', ''),
  'customer'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Helper aman untuk memeriksa apakah user adalah Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
SET row_security = off
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- 4. Tabel Kamar (Satu Sumber Data: Admin -> Publik)
CREATE TABLE IF NOT EXISTS public.rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT NOT NULL UNIQUE,
  floor INTEGER NOT NULL CHECK (floor >= 1),
  name TEXT NOT NULL,
  price_per_month BIGINT NOT NULL CHECK (price_per_month > 0),
  deposit BIGINT NOT NULL DEFAULT 0 CHECK (deposit >= 0),
  size_sqm NUMERIC(5,1) NOT NULL DEFAULT 16.0,
  facilities TEXT[] NOT NULL DEFAULT '{}',
  rules TEXT[] NOT NULL DEFAULT '{}',
  status room_status NOT NULL DEFAULT 'Tersedia',
  photo_url TEXT NOT NULL,
  gallery_urls TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL DEFAULT '',
  held_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Pengaturan Kos & QRIS
CREATE TABLE IF NOT EXISTS public.kos_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  kos_name TEXT NOT NULL DEFAULT 'SE KOST',
  tagline TEXT NOT NULL DEFAULT 'Hunian Modern Nyaman di Pusat Kota',
  address TEXT NOT NULL DEFAULT 'Jl. Kemang Raya No. 48, Jakarta Selatan',
  telegram_username TEXT NOT NULL DEFAULT 'muhammad',
  qris_merchant_name TEXT NOT NULL DEFAULT 'SE KOST',
  qris_image_url TEXT DEFAULT '/assets/aistudio/QRIS_SE_KOST_994ca3c7.jpg',
  qris_expiry_hours INTEGER NOT NULL DEFAULT 24 CHECK (qris_expiry_hours BETWEEN 1 AND 72),
  qris_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.kos_settings
  ADD COLUMN IF NOT EXISTS qris_image_url TEXT DEFAULT '/assets/aistudio/QRIS_SE_KOST_994ca3c7.jpg',
  ADD COLUMN IF NOT EXISTS hero_image_url TEXT DEFAULT '/src/assets/images/hero_kosku_exterior_1797581210054.jpg',
  ADD COLUMN IF NOT EXISTS hero_location_label TEXT DEFAULT 'Kemang Timur, Jakarta Selatan',
  ADD COLUMN IF NOT EXISTS strategic_highlights TEXT[] DEFAULT ARRAY['6 menit ke Stasiun MRT Cipete Raya', '8 menit ke Kawasan Bisnis TB Simatupang', '3 menit ke Minimarket, Klinik, & Kafe'],
  ADD COLUMN IF NOT EXISTS map_lat TEXT DEFAULT '-6.2724',
  ADD COLUMN IF NOT EXISTS map_lng TEXT DEFAULT '106.8192',
  ADD COLUMN IF NOT EXISTS google_maps_url TEXT DEFAULT '',
  ADD COLUMN IF NOT EXISTS map_access_left TEXT DEFAULT 'Akses Mobil 2 Arah',
  ADD COLUMN IF NOT EXISTS map_access_right TEXT DEFAULT 'Parkir Dalam Berpagar';

INSERT INTO public.kos_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 6. Tabel Pemesanan Kamar
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  check_in_date DATE NOT NULL,
  duration_months INTEGER NOT NULL CHECK (duration_months BETWEEN 1 AND 24),
  notes TEXT DEFAULT '',
  room_price_snapshot BIGINT NOT NULL CHECK (room_price_snapshot > 0),
  deposit_snapshot BIGINT NOT NULL DEFAULT 0,
  total_amount BIGINT NOT NULL CHECK (total_amount > 0),
  booking_status booking_status NOT NULL DEFAULT 'Menunggu Pembayaran',
  payment_status payment_status NOT NULL DEFAULT 'Belum Bayar',
  payment_method TEXT NOT NULL DEFAULT 'QRIS',
  held_until TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Tabel Tagihan Bulanan Penghuni
CREATE TABLE IF NOT EXISTS public.bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  bill_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  period_label TEXT NOT NULL,
  due_date DATE NOT NULL,
  amount BIGINT NOT NULL CHECK (amount > 0),
  status payment_status NOT NULL DEFAULT 'Belum Bayar',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Tabel Transaksi Pembayaran QRIS (Audit Trail Permanen)
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  payment_code TEXT NOT NULL UNIQUE,
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  bill_id UUID REFERENCES public.bills(id) ON DELETE SET NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  amount BIGINT NOT NULL CHECK (amount > 0),
  method TEXT NOT NULL DEFAULT 'QRIS',
  status payment_status NOT NULL DEFAULT 'Belum Bayar',
  qris_payload TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  customer_confirmed_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  verified_by TEXT, -- 'admin_manual'
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.payments
  ADD COLUMN IF NOT EXISTS customer_confirmed_at TIMESTAMPTZ;

-- 9. Tabel Penghuni Aktif
CREATE TABLE IF NOT EXISTS public.residents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  room_id UUID NOT NULL REFERENCES public.rooms(id) ON DELETE RESTRICT,
  check_in_date DATE NOT NULL,
  contract_end_date DATE NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. Tabel Fasilitas & Galeri Publik
CREATE TABLE IF NOT EXISTS public.facilities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Kamar', 'Umum')),
  description TEXT NOT NULL DEFAULT '',
  icon_key TEXT NOT NULL DEFAULT 'sparkles',
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Area Kos',
  image_url TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.testimonials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Penghuni SE KOST',
  quote TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- KEBIJAKAN ROW LEVEL SECURITY (RLS) KETAT
-- =============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kos_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.residents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.facilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;

-- Hak akses tabel, sequence, dan fungsi RPC untuk role Supabase
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.rooms, public.facilities, public.gallery_items, public.testimonials, public.kos_settings TO anon, authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.rooms, public.facilities, public.gallery_items, public.testimonials, public.kos_settings, public.bookings, public.bills, public.payments, public.residents TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- PROFILES: User lihat profil sendiri, Admin boleh lihat daftar penghuni (bebas rekursi karena is_admin memakai row_security = off)
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (
    auth.uid() = id
    AND role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid())
  );

-- ROOMS, FACILITIES, GALLERY, SETTINGS: Publik boleh membaca, hanya Admin boleh ubah
DROP POLICY IF EXISTS "rooms_public_read" ON public.rooms;
CREATE POLICY "rooms_public_read" ON public.rooms FOR SELECT USING (true);
DROP POLICY IF EXISTS "rooms_admin_write" ON public.rooms;
CREATE POLICY "rooms_admin_write" ON public.rooms
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "facilities_public_read" ON public.facilities;
CREATE POLICY "facilities_public_read" ON public.facilities FOR SELECT USING (true);
DROP POLICY IF EXISTS "facilities_admin_write" ON public.facilities;
CREATE POLICY "facilities_admin_write" ON public.facilities
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "gallery_public_read" ON public.gallery_items;
CREATE POLICY "gallery_public_read" ON public.gallery_items FOR SELECT USING (true);
DROP POLICY IF EXISTS "gallery_admin_write" ON public.gallery_items;
CREATE POLICY "gallery_admin_write" ON public.gallery_items
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials_public_read" ON public.testimonials;
CREATE POLICY "testimonials_public_read" ON public.testimonials FOR SELECT USING (true);
DROP POLICY IF EXISTS "testimonials_admin_write" ON public.testimonials;
CREATE POLICY "testimonials_admin_write" ON public.testimonials
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "settings_public_read" ON public.kos_settings;
CREATE POLICY "settings_public_read" ON public.kos_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "settings_admin_write" ON public.kos_settings;
CREATE POLICY "settings_admin_write" ON public.kos_settings
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- BOOKINGS: User hanya lihat milik sendiri, pembuatan wajib via RPC aman di bawah
DROP POLICY IF EXISTS "bookings_select_own_or_admin" ON public.bookings;
CREATE POLICY "bookings_select_own_or_admin" ON public.bookings
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "bookings_admin_update" ON public.bookings;
CREATE POLICY "bookings_admin_update" ON public.bookings
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "bookings_admin_delete" ON public.bookings;
CREATE POLICY "bookings_admin_delete" ON public.bookings
  FOR DELETE USING (public.is_admin());

-- BILLS: User hanya lihat milik sendiri, Admin kelola semua
DROP POLICY IF EXISTS "bills_select_own_or_admin" ON public.bills;
CREATE POLICY "bills_select_own_or_admin" ON public.bills
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "bills_admin_all" ON public.bills;
CREATE POLICY "bills_admin_all" ON public.bills
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- PAYMENTS: User hanya lihat milik sendiri.
-- PENTING: User TIDAK BOLEH UPDATE status pembayaran menjadi 'Lunas' dari browser!
DROP POLICY IF EXISTS "payments_select_own_or_admin" ON public.payments;
CREATE POLICY "payments_select_own_or_admin" ON public.payments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "payments_admin_update" ON public.payments;
CREATE POLICY "payments_admin_update" ON public.payments
  FOR UPDATE USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "payments_admin_delete" ON public.payments;
CREATE POLICY "payments_admin_delete" ON public.payments
  FOR DELETE USING (public.is_admin());

-- RESIDENTS: User hanya lihat kontrak sendiri, Admin kelola semua
DROP POLICY IF EXISTS "residents_select_own_or_admin" ON public.residents;
CREATE POLICY "residents_select_own_or_admin" ON public.residents
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

DROP POLICY IF EXISTS "residents_admin_all" ON public.residents;
CREATE POLICY "residents_admin_all" ON public.residents
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- =============================================================================
-- FUNGSI RPC ATOMIK UNTUK PEMESANAN & PEMBAYARAN AMAN (ANTI-RACE-CONDITION)
-- =============================================================================
CREATE OR REPLACE FUNCTION public.create_booking_and_hold_room(
  p_room_id UUID,
  p_check_in_date DATE,
  p_duration_months INTEGER,
  p_notes TEXT DEFAULT ''
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
SET row_security = off
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_room RECORD;
  v_settings RECORD;
  v_booking_id UUID;
  v_payment_id UUID;
  v_booking_code TEXT;
  v_payment_code TEXT;
  v_total BIGINT;
  v_held_until TIMESTAMPTZ;
  v_qris_payload TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan untuk memesan kamar';
  END IF;

  IF p_duration_months < 1 OR p_duration_months > 24 THEN
    RAISE EXCEPTION 'Durasi sewa tidak valid (1-24 bulan)';
  END IF;

  -- Pastikan profil pengguna tersedia agar tidak melanggar foreign key bookings_user_id_fkey
  INSERT INTO public.profiles (id, full_name, email, phone, role)
  SELECT
    u.id,
    COALESCE(u.raw_user_meta_data->>'full_name', split_part(COALESCE(u.email, 'pengguna'), '@', 1)),
    COALESCE(u.email, ''),
    COALESCE(u.raw_user_meta_data->>'phone', ''),
    'customer'
  FROM auth.users u
  WHERE u.id = v_user_id
  ON CONFLICT (id) DO NOTHING;

  -- Kunci baris kamar agar tidak terjadi double booking bersamaan
  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Kamar tidak ditemukan';
  END IF;

  -- Lepaskan otomatis jika sebelumnya ditahan namun sudah melewati batas waktu
  IF v_room.status = 'Ditahan' AND v_room.held_until IS NOT NULL AND v_room.held_until < NOW() THEN
    UPDATE public.rooms SET status = 'Tersedia', held_until = NULL WHERE id = p_room_id;
    v_room.status := 'Tersedia';
  END IF;

  IF v_room.status <> 'Tersedia' THEN
    RAISE EXCEPTION 'Maaf, kamar ini sedang % dan tidak tersedia', v_room.status;
  END IF;

  SELECT * INTO v_settings FROM public.kos_settings WHERE id = 1;
  v_held_until := NOW() + (COALESCE(v_settings.qris_expiry_hours, 24) || ' hours')::INTERVAL;

  -- Hitung nominal TOTAL di sisi server (kebal manipulasi DevTools browser)
  v_total := (v_room.price_per_month * p_duration_months) + v_room.deposit;
  v_booking_code := 'KOS-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(FLOOR(RANDOM() * 9000 + 1000)::TEXT, 4, '0');
  v_payment_code := 'QRIS-' || TO_CHAR(NOW(), 'YYMMDD') || '-' || LPAD(FLOOR(RANDOM() * 9000 + 1000)::TEXT, 4, '0');
  v_qris_payload := '00020101021226580014ID.CO.QRIS.WWW01189360091400000000010303UMI52047011530336054'
    || LENGTH(v_total::TEXT) || v_total::TEXT
    || '5802ID5917' || COALESCE(v_settings.qris_merchant_name, 'SE KOST')
    || '62150111' || v_booking_code || '6304ABCD';

  -- Tahan kamar
  UPDATE public.rooms
  SET status = 'Ditahan', held_until = v_held_until, updated_at = NOW()
  WHERE id = p_room_id;

  -- Buat pemesanan
  INSERT INTO public.bookings (
    booking_code, user_id, room_id, check_in_date, duration_months, notes,
    room_price_snapshot, deposit_snapshot, total_amount,
    booking_status, payment_status, payment_method, held_until
  ) VALUES (
    v_booking_code, v_user_id, p_room_id, p_check_in_date, p_duration_months, COALESCE(p_notes, ''),
    v_room.price_per_month, v_room.deposit, v_total,
    'Menunggu Pembayaran', 'Belum Bayar', 'QRIS', v_held_until
  ) RETURNING id INTO v_booking_id;

  -- Buat tagihan transaksi QRIS
  INSERT INTO public.payments (
    payment_code, booking_id, user_id, room_id, amount, method, status, qris_payload, expires_at
  ) VALUES (
    v_payment_code, v_booking_id, v_user_id, p_room_id, v_total, 'QRIS', 'Belum Bayar', v_qris_payload, v_held_until
  ) RETURNING id INTO v_payment_id;

  RETURN jsonb_build_object(
    'booking_id', v_booking_id,
    'booking_code', v_booking_code,
    'payment_id', v_payment_id,
    'payment_code', v_payment_code,
    'total_amount', v_total,
    'held_until', v_held_until,
    'qris_payload', v_qris_payload
  );
END;
$$;

-- Fungsi untuk melepas kamar yang masa tahan QRIS-nya kedaluwarsa
CREATE OR REPLACE FUNCTION public.release_expired_holds()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_count INTEGER := 0;
BEGIN
  UPDATE public.bookings
  SET booking_status = 'Kedaluwarsa', payment_status = 'Kedaluwarsa', updated_at = NOW()
  WHERE booking_status = 'Menunggu Pembayaran' AND held_until < NOW();

  GET DIAGNOSTICS v_count = ROW_COUNT;

  UPDATE public.payments
  SET status = 'Kedaluwarsa'
  WHERE status = 'Belum Bayar' AND expires_at < NOW();

  UPDATE public.rooms
  SET status = 'Tersedia', held_until = NULL, updated_at = NOW()
  WHERE status = 'Ditahan' AND held_until < NOW();

  RETURN v_count;
END;
$$;

-- Fungsi aman saat pelanggan menekan "Saya Sudah Bayar" pada gambar QRIS merchant
-- Status pembayaran tetap 'Belum Bayar' sampai Admin memverifikasi mutasi masuk
CREATE OR REPLACE FUNCTION public.submit_qris_payment_confirmation(p_payment_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_payment RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Autentikasi diperlukan';
  END IF;

  SELECT * INTO v_payment FROM public.payments WHERE id = p_payment_id FOR UPDATE;
  IF NOT FOUND OR v_payment.user_id <> v_user_id THEN
    RAISE EXCEPTION 'Transaksi tidak ditemukan';
  END IF;

  UPDATE public.payments
  SET customer_confirmed_at = NOW()
  WHERE id = p_payment_id AND status = 'Belum Bayar';

  IF v_payment.booking_id IS NOT NULL THEN
    UPDATE public.bookings
    SET booking_status = 'Menunggu Persetujuan', updated_at = NOW()
    WHERE id = v_payment.booking_id AND booking_status = 'Menunggu Pembayaran';
  END IF;

  RETURN TRUE;
END;
$$;

-- Fungsi khusus Admin untuk menghapus kamar permanen beserta seluruh riwayat terkait
CREATE OR REPLACE FUNCTION public.admin_force_delete_room(p_room_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
SET row_security = off
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Akses ditolak: hanya admin yang dapat menghapus kamar.';
  END IF;

  DELETE FROM public.payments WHERE room_id = p_room_id;
  DELETE FROM public.bills WHERE room_id = p_room_id;
  DELETE FROM public.bookings WHERE room_id = p_room_id;
  DELETE FROM public.residents WHERE room_id = p_room_id;
  DELETE FROM public.rooms WHERE id = p_room_id;

  RETURN TRUE;
END;
$$;

GRANT EXECUTE ON FUNCTION public.create_booking_and_hold_room(UUID, DATE, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.release_expired_holds() TO authenticated;
GRANT EXECUTE ON FUNCTION public.submit_qris_payment_confirmation(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_force_delete_room(UUID) TO authenticated;

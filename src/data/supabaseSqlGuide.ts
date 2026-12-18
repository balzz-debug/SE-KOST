export const SUPABASE_SQL_SNIPPET = `-- Jalankan di Supabase SQL Editor (file lengkap tersedia di /supabase/schema.sql)
-- 1. Tabel utama: profiles, rooms, kos_settings (termasuk gambar QRIS), bookings, bills, payments, residents, testimonials
-- 2. Keamanan RLS:
--    - Publik hanya bisa SELECT rooms, facilities, gallery_items, testimonials, kos_settings
--    - Pelanggan hanya bisa melihat bookings/payments/bills milik sendiri (auth.uid() = user_id)
--    - Pelanggan TIDAK BISA mengubah status pembayaran ke 'Lunas' dari browser
-- 3. Fungsi RPC Atomik:
--    - create_booking_and_hold_room(): kunci kamar (FOR UPDATE) & hitung total di server
--    - submit_qris_payment_confirmation(): catat konfirmasi transfer dari pelanggan tanpa memalsukan status Lunas`;

export const SUPABASE_SECURITY_CHECKLIST = [
  {
    title: 'Row Level Security (RLS) Aktif di Semua Tabel',
    detail:
      'Pelanggan hanya dapat membaca data pesanan dan transaksi miliknya sendiri (auth.uid() = user_id). Hanya akun dengan role admin yang dapat mengubah data kamar atau menandai pembayaran Lunas.',
  },
  {
    title: 'Perhitungan Harga & Penguncian Kamar di Server (RPC)',
    detail:
      'Fungsi create_booking_and_hold_room menghitung total harga sewa + deposit langsung di PostgreSQL dan mengunci baris kamar (FOR UPDATE) untuk mencegah dua orang memesan kamar yang sama bersamaan.',
  },
  {
    title: 'Verifikasi QRIS Gambar oleh Admin (Anti-Pemalsuan)',
    detail:
      'Pelanggan menampilkan gambar QRIS merchant milik kos dan mengirim konfirmasi sudah transfer. Browser pelanggan dilarang keras mengubah status menjadi Lunas; hanya Admin yang dapat menandai Lunas setelah mengecek mutasi masuk.',
  },
  {
    title: 'Pemisahan Kunci Publik & Kunci Rahasia',
    detail:
      'Hanya VITE_SUPABASE_URL dan VITE_SUPABASE_PUBLISHABLE_KEY (atau VITE_SUPABASE_ANON_KEY) yang dipakai di frontend. Service role / secret key tidak pernah diletakkan di browser.',
  },
];

export type UserRole = 'customer' | 'admin';

export type RoomStatus = 'Tersedia' | 'Ditahan' | 'Terisi' | 'Perbaikan';

export type BookingStatus =
  | 'Menunggu Pembayaran'
  | 'Menunggu Persetujuan'
  | 'Disetujui'
  | 'Ditolak'
  | 'Kedaluwarsa';

export type PaymentStatus = 'Belum Bayar' | 'Lunas' | 'Kedaluwarsa' | 'Gagal';

export type QrisScreenState = 'waiting' | 'submitted' | 'success' | 'expired' | 'failed';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  emergencyContact: string;
  role: UserRole;
  avatarInitials: string;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  name: string;
  pricePerMonth: number;
  deposit: number;
  sizeSqm: number;
  facilities: string[];
  rules: string[];
  status: RoomStatus;
  photoUrl: string;
  galleryUrls: string[];
  description: string;
  heldUntil?: string | null;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string;
  userName: string;
  userPhone: string;
  roomId: string;
  roomNumber: string;
  roomName: string;
  floor: number;
  checkInDate: string;
  durationMonths: number;
  notes: string;
  roomPrice: number;
  depositAmount: number;
  totalAmount: number;
  bookingStatus: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: 'QRIS';
  heldUntil: string;
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  paymentCode: string;
  bookingId?: string;
  billId?: string;
  orderCode: string;
  userId: string;
  userName: string;
  roomId: string;
  roomNumber: string;
  roomName: string;
  floor: number;
  amount: number;
  method: 'QRIS';
  status: PaymentStatus;
  qrisPayload: string;
  expiresAt: string;
  customerConfirmedAt?: string | null;
  paidAt?: string | null;
  verifiedBy?: string | null;
  createdAt: string;
}

export interface MonthlyBill {
  id: string;
  billCode: string;
  userId: string;
  userName: string;
  roomId: string;
  roomNumber: string;
  roomName: string;
  floor: number;
  periodLabel: string;
  dueDate: string;
  amount: number;
  status: PaymentStatus;
}

export interface Resident {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phone: string;
  roomId: string;
  roomNumber: string;
  roomName: string;
  floor: number;
  checkInDate: string;
  contractEndDate: string;
  monthlyRent: number;
  active: boolean;
}

export interface FacilityItem {
  id: string;
  name: string;
  category: 'Kamar' | 'Umum';
  description: string;
  iconKey:
    | 'ac'
    | 'bed'
    | 'wardrobe'
    | 'bath'
    | 'wifi'
    | 'parking'
    | 'kitchen'
    | 'laundry'
    | 'shield'
    | 'cctv'
    | 'lounge'
    | 'desk';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
}

export interface KosSettings {
  kosName: string;
  tagline: string;
  address: string;
  telegramUsername: string;
  qrisMerchantName: string;
  qrisImageUrl: string;
  qrisExpiryHours: number;
  qrisActive: boolean;
  heroImageUrl: string;
  heroLocationLabel: string;
  strategicHighlights: string[];
  mapLat: string;
  mapLng: string;
  googleMapsUrl: string;
  mapAccessLeft: string;
  mapAccessRight: string;
}

export type PublicPage =
  | 'beranda'
  | 'kamar'
  | 'detail-kamar'
  | 'fasilitas'
  | 'galeri-lokasi'
  | 'pesan-kamar'
  | 'pesanan-saya'
  | 'pembayaran'
  | 'riwayat-pembayaran'
  | 'profil';

export type AdminTab =
  | 'ringkasan'
  | 'kamar'
  | 'pemesanan'
  | 'penghuni'
  | 'tagihan'
  | 'pembayaran'
  | 'fasilitas-galeri'
  | 'laporan'
  | 'pengaturan';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  description?: string;
}

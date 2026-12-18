import type {
  Booking,
  FacilityItem,
  GalleryItem,
  KosSettings,
  MonthlyBill,
  PaymentTransaction,
  Resident,
  Room,
  TestimonialItem,
  UserProfile,
} from '../types/kosku';
import { buildQrisPayload } from '../lib/supabaseClient';

export const HERO_IMAGE = '/src/assets/images/hero_kosku_exterior_1797581210054.jpg';
export const IMG_DELUXE = '/src/assets/images/room_deluxe_corner_1797581209968.jpg';
export const IMG_STUDIO = '/src/assets/images/room_studio_suite_1797581210433.jpg';
export const IMG_STANDARD = '/src/assets/images/room_standard_cozy_1797581211087.jpg';
export const IMG_LOUNGE = '/src/assets/images/facility_coworking_lounge_1797581211094.jpg';
export const IMG_ROOFTOP = '/src/assets/images/gallery_rooftop_terrace_1797581211260.jpg';

export const DEFAULT_QRIS_IMAGE = '/assets/aistudio/QRIS_SE_KOST_994ca3c7.jpg';

export const INITIAL_SETTINGS: KosSettings = {
  kosName: 'SE KOST',
  tagline: 'Hunian Modern Nyaman dengan Sistem Pembayaran Transparan',
  address: 'Jl. Kemang Timur Raya No. 48, Jakarta Selatan 12730',
  telegramUsername: 'muhammad',
  qrisMerchantName: 'SE KOST',
  qrisImageUrl: DEFAULT_QRIS_IMAGE,
  qrisExpiryHours: 24,
  qrisActive: true,
  heroImageUrl: HERO_IMAGE,
  heroLocationLabel: 'Kemang Timur, Jakarta Selatan',
  strategicHighlights: [
    '6 menit ke Stasiun MRT Cipete Raya',
    '8 menit ke Kawasan Bisnis TB Simatupang',
    '3 menit ke Minimarket, Klinik, & Kafe',
  ],
  mapLat: '-6.2724',
  mapLng: '106.8192',
  googleMapsUrl: '',
  mapAccessLeft: 'Akses Mobil 2 Arah',
  mapAccessRight: 'Parkir Dalam Berpagar',
};

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'room-101',
    roomNumber: '101',
    floor: 1,
    name: 'Standard Cozy',
    pricePerMonth: 1650000,
    deposit: 500000,
    sizeSqm: 14,
    facilities: ['AC Inverter', 'Kasur Springbed', 'Lemari Kayu', 'Meja Kerja', 'Kamar Mandi Dalam', 'WiFi 150 Mbps'],
    rules: [
      'Jam bertamu maksimal pukul 22.00 WIB',
      'Dilarang merokok di dalam kamar',
      'Listrik token ditanggung penghuni sesuai pemakaian',
      'Menjaga ketenangan area lorong setelah pukul 22.30 WIB',
    ],
    status: 'Tersedia',
    photoUrl: IMG_STANDARD,
    galleryUrls: [IMG_STANDARD, IMG_LOUNGE, HERO_IMAGE],
    description:
      'Kamar terang di lantai dasar dengan pencahayaan alami pagi hari, akses cepat ke area parkir motor dan dapur bersama.',
  },
  {
    id: 'room-102',
    roomNumber: '102',
    floor: 1,
    name: 'Standard Garden',
    pricePerMonth: 1750000,
    deposit: 500000,
    sizeSqm: 15,
    facilities: ['AC Inverter', 'Kasur Springbed', 'Lemari Kayu', 'Kamar Mandi Dalam', 'WiFi 150 Mbps'],
    rules: [
      'Jam bertamu maksimal pukul 22.00 WIB',
      'Dilarang membawa hewan peliharaan',
      'Dilarang merokok di dalam kamar',
    ],
    status: 'Terisi',
    photoUrl: IMG_DELUXE,
    galleryUrls: [IMG_DELUXE, IMG_STANDARD, IMG_LOUNGE],
    description:
      'Menghadap langsung taman dalam yang tenang dengan sirkulasi udara silang dan kamar mandi dalam berair hangat.',
  },
  {
    id: 'room-201',
    roomNumber: '201',
    floor: 2,
    name: 'Deluxe Corner',
    pricePerMonth: 2250000,
    deposit: 750000,
    sizeSqm: 18,
    facilities: ['AC Inverter', 'Kasur Queen', 'Lemari Besar', 'Meja Kerja', 'Kamar Mandi Dalam', 'Water Heater', 'WiFi 150 Mbps'],
    rules: [
      'Jam bertamu maksimal pukul 22.00 WIB',
      'Tamu menginap wajib lapor admin via Telegram',
      'Dilarang merokok di dalam kamar',
    ],
    status: 'Tersedia',
    photoUrl: IMG_DELUXE,
    galleryUrls: [IMG_DELUXE, IMG_STUDIO, IMG_LOUNGE],
    description:
      'Kamar sudut lantai 2 dengan meja kerja luas, pencahayaan LED hangat, lemari full-height, dan jendela ganda kedap suara.',
  },
  {
    id: 'room-202',
    roomNumber: '202',
    floor: 2,
    name: 'Deluxe Balcony',
    pricePerMonth: 2350000,
    deposit: 750000,
    sizeSqm: 19,
    facilities: ['AC Inverter', 'Kasur Queen', 'Balkon Pribadi', 'Meja Kerja', 'Kamar Mandi Dalam', 'Water Heater', 'WiFi 150 Mbps'],
    rules: [
      'Jam bertamu maksimal pukul 22.00 WIB',
      'Balkon dilarang untuk menjemur pakaian berlebihan',
      'Dilarang merokok di dalam kamar',
    ],
    status: 'Tersedia',
    photoUrl: IMG_STUDIO,
    galleryUrls: [IMG_STUDIO, IMG_DELUXE, IMG_ROOFTOP],
    description:
      'Dilengkapi balkon pribadi menghadap kota, cocok untuk pekerja remote yang membutuhkan ruang kerja nyaman dan tenang.',
  },
  {
    id: 'room-301',
    roomNumber: '301',
    floor: 3,
    name: 'Executive Studio Suite',
    pricePerMonth: 2850000,
    deposit: 1000000,
    sizeSqm: 24,
    facilities: ['AC Inverter', 'Kasur Queen', 'Smart TV', 'Meja Kerja Ergonomis', 'Kamar Mandi Kaca', 'Water Heater', 'Kulkas Mini', 'WiFi 150 Mbps'],
    rules: [
      'Jam bertamu maksimal pukul 22.00 WIB',
      'Tamu menginap maksimal 2 malam per bulan dengan izin admin',
      'Dilarang merokok di dalam area bangunan',
    ],
    status: 'Tersedia',
    photoUrl: IMG_STUDIO,
    galleryUrls: [IMG_STUDIO, IMG_DELUXE, IMG_ROOFTOP],
    description:
      'Unit studio paling lapang di lantai 3 dekat rooftop lounge. Menghadirkan kamar mandi partisi kaca modern dan kulkas mini pribadi.',
  },
  {
    id: 'room-302',
    roomNumber: '302',
    floor: 3,
    name: 'Executive Rooftop View',
    pricePerMonth: 2750000,
    deposit: 1000000,
    sizeSqm: 22,
    facilities: ['AC Inverter', 'Kasur Queen', 'Meja Kerja', 'Kamar Mandi Dalam', 'Water Heater', 'WiFi 150 Mbps'],
    rules: [
      'Jam bertamu maksimal pukul 22.00 WIB',
      'Dilarang merokok di dalam kamar',
    ],
    status: 'Terisi',
    photoUrl: IMG_STANDARD,
    galleryUrls: [IMG_STANDARD, IMG_ROOFTOP, HERO_IMAGE],
    description:
      'Kamar eksklusif lantai atas dengan pemandangan langsung ke teras rooftop dan akses mudah ke ruang santai.',
  },
];

export const INITIAL_FACILITIES: FacilityItem[] = [
  { id: 'fac-1', name: 'AC Inverter Hemat Daya', category: 'Kamar', description: 'Suhu sejuk dan senyap di setiap kamar.', iconKey: 'ac' },
  { id: 'fac-2', name: 'Kasur Orthopedic Nyaman', category: 'Kamar', description: 'Springbed berkualitas lengkap dengan sprei katun.', iconKey: 'bed' },
  { id: 'fac-3', name: 'Lemari Pakaian Luas', category: 'Kamar', description: 'Lemari built-in dengan gantungan dan laci kunci.', iconKey: 'wardrobe' },
  { id: 'fac-4', name: 'Kamar Mandi Dalam', category: 'Kamar', description: 'Shower air hangat, kloset duduk, dan exhaust fan.', iconKey: 'bath' },
  { id: 'fac-5', name: 'WiFi Fiber 150 Mbps', category: 'Umum', description: 'Akses internet stabil dengan access point tiap lantai.', iconKey: 'wifi' },
  { id: 'fac-6', name: 'Parkir Motor & Mobil', category: 'Umum', description: 'Area parkir beratap dengan kartu akses penghuni.', iconKey: 'parking' },
  { id: 'fac-7', name: 'Dapur Bersama & Coworking', category: 'Umum', description: 'Kompor induksi, kulkas bersama, dispenser, dan meja kerja.', iconKey: 'kitchen' },
  { id: 'fac-8', name: 'Laundry & Jemuran Rooftop', category: 'Umum', description: 'Mesin cuci otomatis dan area pengeringan tertutup.', iconKey: 'laundry' },
  { id: 'fac-9', name: 'Keamanan & CCTV 24 Jam', category: 'Umum', description: 'Gerbang smart-lock dan kamera pengawas di semua sudut.', iconKey: 'cctv' },
];

export const INITIAL_GALLERY: GalleryItem[] = [
  { id: 'gal-1', title: 'Fasad & Taman Tengah SE KOST', category: 'Eksterior', imageUrl: HERO_IMAGE },
  { id: 'gal-2', title: 'Kamar Deluxe Corner Lantai 2', category: 'Kamar', imageUrl: IMG_DELUXE },
  { id: 'gal-3', title: 'Executive Studio Suite Lantai 3', category: 'Kamar', imageUrl: IMG_STUDIO },
  { id: 'gal-4', title: 'Kamar Standard Cozy Lantai 1', category: 'Kamar', imageUrl: IMG_STANDARD },
  { id: 'gal-5', title: 'Dapur Bersama & Coworking Space', category: 'Fasilitas Umum', imageUrl: IMG_LOUNGE },
  { id: 'gal-6', title: 'Rooftop Lounge & Area Parkir', category: 'Fasilitas Umum', imageUrl: IMG_ROOFTOP },
];

export const INITIAL_CUSTOMERS: UserProfile[] = [
  {
    id: 'user-demo-1',
    fullName: 'Nadia Kusuma',
    email: 'nadia.kusuma@email.id',
    phone: '081234567890',
    emergencyContact: '081298765432 (Ibu Sari)',
    role: 'customer',
    avatarInitials: 'NK',
  },
  {
    id: 'user-demo-2',
    fullName: 'Rafi Pratama',
    email: 'rafi.pratama@email.id',
    phone: '081355667788',
    emergencyContact: '081311223344 (Bpk. Hendra)',
    role: 'customer',
    avatarInitials: 'RP',
  },
];

export const DEMO_ADMIN_USER: UserProfile = {
  id: 'admin-kosku-1',
  fullName: 'Admin SE KOST',
  email: 'admin@sekost.id',
  phone: '081100220033',
  emergencyContact: 'Kantor Pengelola SE KOST',
  role: 'admin',
  avatarInitials: 'AK',
};

const now = Date.now();
const plusHours = (h: number) => new Date(now + h * 3600 * 1000).toISOString();
const minusDays = (d: number) => new Date(now - d * 86400 * 1000).toISOString();

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'book-1',
    bookingCode: 'KOS-2026-0001',
    userId: 'user-demo-1',
    userName: 'Nadia Kusuma',
    userPhone: '081234567890',
    roomId: 'room-102',
    roomNumber: '102',
    roomName: 'Standard Garden',
    floor: 1,
    checkInDate: '2026-11-01',
    durationMonths: 3,
    notes: 'Mohon dibantu akses parkir motor.',
    roomPrice: 1750000,
    depositAmount: 500000,
    totalAmount: 5750000,
    bookingStatus: 'Disetujui',
    paymentStatus: 'Lunas',
    paymentMethod: 'QRIS',
    heldUntil: minusDays(14),
    createdAt: minusDays(15),
  },
  {
    id: 'book-2',
    bookingCode: 'KOS-2026-0002',
    userId: 'user-demo-2',
    userName: 'Rafi Pratama',
    userPhone: '081355667788',
    roomId: 'room-302',
    roomNumber: '302',
    roomName: 'Executive Rooftop View',
    floor: 3,
    checkInDate: '2026-12-01',
    durationMonths: 1,
    notes: 'Check-in pagi sekitar pukul 10.00 WIB.',
    roomPrice: 2750000,
    depositAmount: 1000000,
    totalAmount: 3750000,
    bookingStatus: 'Disetujui',
    paymentStatus: 'Lunas',
    paymentMethod: 'QRIS',
    heldUntil: minusDays(4),
    createdAt: minusDays(5),
  },
];

export const INITIAL_BILLS: MonthlyBill[] = [
  {
    id: 'bill-1',
    billCode: 'TAG-2026-1201',
    userId: 'user-demo-1',
    userName: 'Nadia Kusuma',
    roomId: 'room-102',
    roomNumber: '102',
    roomName: 'Standard Garden',
    floor: 1,
    periodLabel: 'Sewa Bulan Januari 2027',
    dueDate: '2027-01-05',
    amount: 1750000,
    status: 'Belum Bayar',
  },
];

export const INITIAL_PAYMENTS: PaymentTransaction[] = [
  {
    id: 'pay-1',
    paymentCode: 'QRIS-261203-8821',
    bookingId: 'book-1',
    orderCode: 'KOS-2026-0001',
    userId: 'user-demo-1',
    userName: 'Nadia Kusuma',
    roomId: 'room-102',
    roomNumber: '102',
    roomName: 'Standard Garden',
    floor: 1,
    amount: 5750000,
    method: 'QRIS',
    status: 'Lunas',
    qrisPayload: buildQrisPayload('SE KOST', 'KOS-2026-0001', 5750000),
    expiresAt: minusDays(14),
    paidAt: minusDays(15),
    verifiedBy: 'webhook_qris',
    createdAt: minusDays(15),
  },
  {
    id: 'pay-2',
    paymentCode: 'QRIS-261213-4410',
    bookingId: 'book-2',
    orderCode: 'KOS-2026-0002',
    userId: 'user-demo-2',
    userName: 'Rafi Pratama',
    roomId: 'room-302',
    roomNumber: '302',
    roomName: 'Executive Rooftop View',
    floor: 3,
    amount: 3750000,
    method: 'QRIS',
    status: 'Lunas',
    qrisPayload: buildQrisPayload('SE KOST', 'KOS-2026-0002', 3750000),
    expiresAt: minusDays(4),
    paidAt: minusDays(5),
    verifiedBy: 'webhook_qris',
    createdAt: minusDays(5),
  },
  {
    id: 'pay-3',
    paymentCode: 'QRIS-261218-1009',
    billId: 'bill-1',
    orderCode: 'TAG-2026-1201',
    userId: 'user-demo-1',
    userName: 'Nadia Kusuma',
    roomId: 'room-102',
    roomNumber: '102',
    roomName: 'Standard Garden',
    floor: 1,
    amount: 1750000,
    method: 'QRIS',
    status: 'Belum Bayar',
    qrisPayload: buildQrisPayload('SE KOST', 'TAG-2026-1201', 1750000),
    expiresAt: plusHours(24),
    paidAt: null,
    verifiedBy: null,
    createdAt: new Date(now).toISOString(),
  },
];

export const INITIAL_RESIDENTS: Resident[] = [
  {
    id: 'res-1',
    userId: 'user-demo-1',
    fullName: 'Nadia Kusuma',
    email: 'nadia.kusuma@email.id',
    phone: '081234567890',
    roomId: 'room-102',
    roomNumber: '102',
    roomName: 'Standard Garden',
    floor: 1,
    checkInDate: '2026-11-01',
    contractEndDate: '2027-02-01',
    monthlyRent: 1750000,
    active: true,
  },
  {
    id: 'res-2',
    userId: 'user-demo-2',
    fullName: 'Rafi Pratama',
    email: 'rafi.pratama@email.id',
    phone: '081355667788',
    roomId: 'room-302',
    roomNumber: '302',
    roomName: 'Executive Rooftop View',
    floor: 3,
    checkInDate: '2026-12-01',
    contractEndDate: '2027-01-01',
    monthlyRent: 2750000,
    active: true,
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'testi-1',
    name: 'Nadia Kusuma',
    role: 'Product Designer · Penghuni Lantai 1 (Sejak Nov 2026)',
    quote:
      'Sebelumnya saya kesulitan mencari kos yang transparan soal tagihan dan aturan. Setelah pindah ke SE KOST, pemesanan dan bayar sewa bulanan lewat QRIS selesai dalam 1 menit dan buktinya langsung tersimpan rapi.',
  },
  {
    id: 'testi-2',
    name: 'Rafi Pratama',
    role: 'Software Engineer · Penghuni Lantai 3',
    quote:
      'WiFi 150 Mbps-nya stabil untuk meeting seharian dari ruang coworking maupun kamar. Kalau ada kendala teknis, chat ke Telegram admin langsung direspons cepat tanpa formulir berbelit.',
  },
  {
    id: 'testi-3',
    name: 'Clarissa Tan',
    role: 'Mahasiswi Pascasarjana · Penghuni Periode 2026',
    quote:
      'Lingkungan bersih, keamanan CCTV dan smart-lock membuat pulang malam tetap tenang. Harga yang tampil di website persis sama dengan total tagihan saat bayar.',
  },
];

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AdminTab,
  Booking,
  FacilityItem,
  GalleryItem,
  KosSettings,
  MonthlyBill,
  PaymentTransaction,
  PublicPage,
  Resident,
  Room,
  TestimonialItem,
  ToastMessage,
  UserProfile,
} from '../types/kosku';
import {
  DEMO_ADMIN_USER,
  INITIAL_BILLS,
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMERS,
  INITIAL_FACILITIES,
  INITIAL_GALLERY,
  INITIAL_PAYMENTS,
  INITIAL_RESIDENTS,
  INITIAL_ROOMS,
  INITIAL_SETTINGS,
  TESTIMONIALS,
} from '../data/initialData';
import { buildQrisPayload, getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';

interface StoredState {
  rooms: Room[];
  bookings: Booking[];
  payments: PaymentTransaction[];
  bills: MonthlyBill[];
  residents: Resident[];
  facilities: FacilityItem[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  settings: KosSettings;
  customers: UserProfile[];
  currentUser: UserProfile | null;
}

const STORAGE_KEY = 'kosku_app_state_v1';

const isUuid = (val?: string | null): boolean =>
  Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

const loadInitialState = (): StoredState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredState>;
      return {
        rooms: parsed.rooms?.length ? parsed.rooms : INITIAL_ROOMS,
        bookings: parsed.bookings ?? INITIAL_BOOKINGS,
        payments: parsed.payments ?? INITIAL_PAYMENTS,
        bills: parsed.bills ?? INITIAL_BILLS,
        residents: parsed.residents ?? INITIAL_RESIDENTS,
        facilities: Array.isArray(parsed.facilities)
          ? parsed.facilities
          : isSupabaseConfigured()
            ? []
            : INITIAL_FACILITIES,
        gallery: Array.isArray(parsed.gallery)
          ? parsed.gallery
          : isSupabaseConfigured()
            ? []
            : INITIAL_GALLERY,
        testimonials: Array.isArray(parsed.testimonials)
          ? parsed.testimonials
          : isSupabaseConfigured()
            ? []
            : TESTIMONIALS,
        settings: parsed.settings
          ? {
              ...INITIAL_SETTINGS,
              ...parsed.settings,
              kosName:
                !parsed.settings.kosName ||
                parsed.settings.kosName === 'KosKu Residence' ||
                parsed.settings.kosName === 'KosKu'
                  ? INITIAL_SETTINGS.kosName
                  : parsed.settings.kosName,
              telegramUsername:
                !parsed.settings.telegramUsername ||
                parsed.settings.telegramUsername === 'kosku_admin'
                  ? INITIAL_SETTINGS.telegramUsername
                  : parsed.settings.telegramUsername,
              qrisImageUrl: parsed.settings.qrisImageUrl || INITIAL_SETTINGS.qrisImageUrl,
              qrisMerchantName:
                !parsed.settings.qrisImageUrl &&
                parsed.settings.qrisMerchantName === 'KOSKU RESIDENCE ID'
                  ? INITIAL_SETTINGS.qrisMerchantName
                  : parsed.settings.qrisMerchantName || INITIAL_SETTINGS.qrisMerchantName,
              heroImageUrl: parsed.settings.heroImageUrl || INITIAL_SETTINGS.heroImageUrl,
              heroLocationLabel:
                parsed.settings.heroLocationLabel || INITIAL_SETTINGS.heroLocationLabel,
              strategicHighlights:
                Array.isArray(parsed.settings.strategicHighlights) &&
                parsed.settings.strategicHighlights.length > 0
                  ? parsed.settings.strategicHighlights
                  : INITIAL_SETTINGS.strategicHighlights,
              mapLat: parsed.settings.mapLat || INITIAL_SETTINGS.mapLat,
              mapLng: parsed.settings.mapLng || INITIAL_SETTINGS.mapLng,
              googleMapsUrl: parsed.settings.googleMapsUrl || INITIAL_SETTINGS.googleMapsUrl,
              mapAccessLeft: parsed.settings.mapAccessLeft || INITIAL_SETTINGS.mapAccessLeft,
              mapAccessRight: parsed.settings.mapAccessRight || INITIAL_SETTINGS.mapAccessRight,
            }
          : INITIAL_SETTINGS,
        customers: parsed.customers?.length ? parsed.customers : INITIAL_CUSTOMERS,
        currentUser: parsed.currentUser ?? null,
      };
    }
  } catch {
    // Fallback cleanly to initial seed data
  }
  return {
    rooms: INITIAL_ROOMS,
    bookings: INITIAL_BOOKINGS,
    payments: INITIAL_PAYMENTS,
    bills: INITIAL_BILLS,
    residents: INITIAL_RESIDENTS,
    facilities: isSupabaseConfigured() ? [] : INITIAL_FACILITIES,
    gallery: isSupabaseConfigured() ? [] : INITIAL_GALLERY,
    testimonials: isSupabaseConfigured() ? [] : TESTIMONIALS,
    settings: INITIAL_SETTINGS,
    customers: INITIAL_CUSTOMERS,
    currentUser: null,
  };
};

interface CreateBookingInput {
  roomId: string;
  checkInDate: string;
  durationMonths: number;
  notes: string;
}

export interface AuthActionResult {
  ok: boolean;
  needsEmailVerification?: boolean;
  errorMessage?: string;
}

export interface DeleteRoomResult {
  ok: boolean;
  needsForce?: boolean;
  linkedLabel?: string;
}

interface KoskuContextValue {
  // Navigation & UI
  mode: 'public' | 'admin';
  setMode: (mode: 'public' | 'admin') => void;
  publicPage: PublicPage;
  navigatePublic: (page: PublicPage, roomId?: string) => void;
  adminTab: AdminTab;
  setAdminTab: (tab: AdminTab) => void;
  selectedRoomId: string | null;
  setSelectedRoomId: (id: string | null) => void;
  pendingBookingRoomId: string | null;
  setPendingBookingRoomId: (id: string | null) => void;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode: 'login' | 'register', pendingRoomId?: string) => void;
  closeAuthModal: () => void;
  activeQrisPaymentId: string | null;
  openQrisModal: (paymentId: string) => void;
  closeQrisModal: () => void;

  // Data
  supabaseConnected: boolean;
  currentUser: UserProfile | null;
  rooms: Room[];
  bookings: Booking[];
  payments: PaymentTransaction[];
  bills: MonthlyBill[];
  residents: Resident[];
  facilities: FacilityItem[];
  gallery: GalleryItem[];
  testimonials: TestimonialItem[];
  settings: KosSettings;
  customers: UserProfile[];
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Auth Actions
  loginWithEmail: (email: string, password: string) => Promise<AuthActionResult>;
  registerCustomer: (
    fullName: string,
    email: string,
    phone: string,
    password: string
  ) => Promise<AuthActionResult>;
  resendVerificationEmail: (email: string) => Promise<AuthActionResult>;
  sendPasswordReset: (email: string) => Promise<AuthActionResult>;
  quickDemoLogin: (role: 'customer' | 'admin') => void;
  logout: () => Promise<void>;
  updateProfile: (
    updates: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'emergencyContact'>>
  ) => Promise<void>;

  // Booking & QRIS Payment Actions
  startBookingFlow: (roomId: string) => void;
  createBookingAndPayment: (input: CreateBookingInput) => Promise<PaymentTransaction | null>;
  reopenBookingQris: (bookingId: string) => void;
  openBillQris: (billId: string) => void;
  regenerateQrisForPayment: (paymentId: string) => PaymentTransaction | null;
  submitCustomerQrisConfirmation: (paymentId: string) => Promise<boolean>;
  completePaymentSuccess: (paymentId: string, verifiedBy?: 'webhook_qris' | 'admin_manual') => void;
  markPaymentFailed: (paymentId: string) => void;
  markPaymentExpired: (paymentId: string) => void;

  // Admin CRUD Actions
  hasUnsyncedRooms: boolean;
  syncRoomsToSupabase: () => Promise<boolean>;
  saveRoom: (room: Omit<Room, 'id'> & { id?: string }) => Promise<void>;
  updateRoomStatus: (roomId: string, status: Room['status']) => Promise<void>;
  deleteRoom: (roomId: string, force?: boolean) => Promise<DeleteRoomResult>;
  approveBooking: (bookingId: string) => void;
  rejectBooking: (bookingId: string) => void;
  createMonthlyBill: (residentId: string, periodLabel: string, dueDate: string) => void;
  addFacility: (item: Omit<FacilityItem, 'id'>) => Promise<void>;
  deleteFacility: (id: string) => Promise<void>;
  addGalleryItem: (item: Omit<GalleryItem, 'id'>) => Promise<void>;
  updateGalleryItem: (
    id: string,
    updates: Partial<Pick<GalleryItem, 'title' | 'category' | 'imageUrl'>>
  ) => Promise<void>;
  deleteGalleryItem: (id: string) => Promise<void>;
  addTestimonial: (item: Omit<TestimonialItem, 'id'>) => Promise<boolean>;
  updateTestimonial: (
    id: string,
    updates: Partial<Pick<TestimonialItem, 'name' | 'role' | 'quote'>>
  ) => Promise<boolean>;
  deleteTestimonial: (id: string) => Promise<void>;
  updateSettings: (next: KosSettings) => void;
}

const KoskuContext = createContext<KoskuContextValue | undefined>(undefined);

export const KoskuProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoredState>(loadInitialState);
  const [mode, setModeState] = useState<'public' | 'admin'>('public');
  const [publicPage, setPublicPage] = useState<PublicPage>('beranda');
  const [adminTab, setAdminTab] = useState<AdminTab>('ringkasan');
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);
  const [pendingBookingRoomId, setPendingBookingRoomId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [activeQrisPaymentId, setActiveQrisPaymentId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const supabaseConnected = isSupabaseConfigured();

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist locally for instant responsiveness and demo state
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Auto-release expired holds every 15 seconds (mirrors Supabase release_expired_holds())
  useEffect(() => {
    const releaseExpired = () => {
      const nowMs = Date.now();
      setState((prev) => {
        let changed = false;
        const expiredBookingIds = new Set<string>();
        const expiredRoomIds = new Set<string>();

        const nextBookings = prev.bookings.map((b) => {
          if (b.bookingStatus === 'Menunggu Pembayaran' && new Date(b.heldUntil).getTime() < nowMs) {
            changed = true;
            expiredBookingIds.add(b.id);
            expiredRoomIds.add(b.roomId);
            return {
              ...b,
              bookingStatus: 'Kedaluwarsa' as const,
              paymentStatus: 'Kedaluwarsa' as const,
            };
          }
          return b;
        });

        const nextPayments = prev.payments.map((p) => {
          if (p.status === 'Belum Bayar' && new Date(p.expiresAt).getTime() < nowMs) {
            changed = true;
            if (p.bookingId) expiredBookingIds.add(p.bookingId);
            return { ...p, status: 'Kedaluwarsa' as const };
          }
          return p;
        });

        const nextRooms = prev.rooms.map((r) => {
          if (
            (r.status === 'Ditahan' && r.heldUntil && new Date(r.heldUntil).getTime() < nowMs) ||
            (r.status === 'Ditahan' && expiredRoomIds.has(r.id))
          ) {
            changed = true;
            return { ...r, status: 'Tersedia' as const, heldUntil: null };
          }
          return r;
        });

        if (!changed) return prev;
        return {
          ...prev,
          bookings: nextBookings,
          payments: nextPayments,
          rooms: nextRooms,
        };
      });
    };

    releaseExpired();
    const timer = setInterval(releaseExpired, 15000);
    return () => clearInterval(timer);
  }, []);

  const mapSupabaseRooms = (rows: Record<string, unknown>[]): Room[] =>
    rows.map((r) => ({
      id: String(r.id),
      roomNumber: String(r.room_number),
      floor: Number(r.floor || 1),
      name: String(r.name),
      pricePerMonth: Number(r.price_per_month),
      deposit: Number(r.deposit || 0),
      sizeSqm: Number(r.size_sqm || 16),
      facilities: Array.isArray(r.facilities) ? (r.facilities as string[]) : [],
      rules: Array.isArray(r.rules) ? (r.rules as string[]) : [],
      status: (r.status as Room['status']) || 'Tersedia',
      photoUrl: String(r.photo_url || ''),
      galleryUrls:
        Array.isArray(r.gallery_urls) && r.gallery_urls.length
          ? (r.gallery_urls as string[])
          : [String(r.photo_url || '')],
      description: String(r.description || ''),
      heldUntil: (r.held_until as string | null) ?? null,
    }));

  const syncUserRecordsFromSupabase = useCallback(
    async (user: UserProfile, latestRooms: Room[]) => {
      const supabase = getSupabaseClient();
      if (!supabase) return;

      const roomMap = new Map(latestRooms.map((r) => [r.id, r]));

      const [{ data: profilesData }, { data: bookingsData }, { data: paymentsData }, { data: billsData }, { data: residentsData }] =
        await Promise.all([
          supabase.from('profiles').select('id, full_name, email, phone'),
          supabase.from('bookings').select('*').order('created_at', { ascending: false }),
          supabase.from('payments').select('*').order('created_at', { ascending: false }),
          supabase.from('bills').select('*').order('created_at', { ascending: false }),
          supabase.from('residents').select('*').order('created_at', { ascending: false }),
        ]);

      const profileMap = new Map<string, { full_name?: string; email?: string; phone?: string }>();
      if (Array.isArray(profilesData)) {
        profilesData.forEach((p) => profileMap.set(String(p.id), p));
      }

      const resolveName = (uid: string) =>
        uid === user.id ? user.fullName : profileMap.get(uid)?.full_name || 'Penghuni SE KOST';
      const resolvePhone = (uid: string) =>
        uid === user.id ? user.phone : profileMap.get(uid)?.phone || '';
      const resolveEmail = (uid: string) =>
        uid === user.id ? user.email : profileMap.get(uid)?.email || '';

      setState((prev) => {
        const nextBookings: Booking[] = Array.isArray(bookingsData)
          ? bookingsData.map((b) => {
              const room = roomMap.get(String(b.room_id));
              return {
                id: String(b.id),
                bookingCode: String(b.booking_code),
                userId: String(b.user_id),
                userName: resolveName(String(b.user_id)),
                userPhone: resolvePhone(String(b.user_id)),
                roomId: String(b.room_id),
                roomNumber: room?.roomNumber || '-',
                roomName: room?.name || 'Kamar',
                floor: room?.floor || 1,
                checkInDate: String(b.check_in_date),
                durationMonths: Number(b.duration_months || 1),
                notes: String(b.notes || ''),
                roomPrice: Number(b.room_price_snapshot || room?.pricePerMonth || 0),
                depositAmount: Number(b.deposit_snapshot || room?.deposit || 0),
                totalAmount: Number(b.total_amount || 0),
                bookingStatus: b.booking_status,
                paymentStatus: b.payment_status,
                paymentMethod: 'QRIS',
                heldUntil: String(b.held_until),
                createdAt: String(b.created_at),
              };
            })
          : prev.bookings;

        const bookingById = new Map(nextBookings.map((b) => [b.id, b]));
        const billById = new Map(
          (Array.isArray(billsData) ? billsData : []).map((bl) => [String(bl.id), bl])
        );

        const nextPayments: PaymentTransaction[] = Array.isArray(paymentsData)
          ? paymentsData.map((p) => {
              const room = roomMap.get(String(p.room_id));
              const b = p.booking_id ? bookingById.get(String(p.booking_id)) : undefined;
              const bl = p.bill_id ? billById.get(String(p.bill_id)) : undefined;
              return {
                id: String(p.id),
                paymentCode: String(p.payment_code),
                bookingId: p.booking_id ? String(p.booking_id) : undefined,
                billId: p.bill_id ? String(p.bill_id) : undefined,
                orderCode: b?.bookingCode || (bl ? String(bl.bill_code) : String(p.payment_code)),
                userId: String(p.user_id),
                userName: resolveName(String(p.user_id)),
                roomId: String(p.room_id),
                roomNumber: room?.roomNumber || '-',
                roomName: room?.name || 'Kamar',
                floor: room?.floor || 1,
                amount: Number(p.amount || 0),
                method: 'QRIS',
                status: p.status,
                qrisPayload: String(p.qris_payload || ''),
                expiresAt: String(p.expires_at),
                customerConfirmedAt: p.customer_confirmed_at ? String(p.customer_confirmed_at) : null,
                paidAt: p.paid_at ? String(p.paid_at) : null,
                verifiedBy: p.verified_by ?? null,
                createdAt: String(p.created_at),
              };
            })
          : prev.payments;

        const nextBills: MonthlyBill[] = Array.isArray(billsData)
          ? billsData.map((bl) => {
              const room = roomMap.get(String(bl.room_id));
              return {
                id: String(bl.id),
                billCode: String(bl.bill_code),
                userId: String(bl.user_id),
                userName: resolveName(String(bl.user_id)),
                roomId: String(bl.room_id),
                roomNumber: room?.roomNumber || '-',
                roomName: room?.name || 'Kamar',
                floor: room?.floor || 1,
                periodLabel: String(bl.period_label),
                dueDate: String(bl.due_date),
                amount: Number(bl.amount || 0),
                status: bl.status,
              };
            })
          : prev.bills;

        const nextResidents: Resident[] = Array.isArray(residentsData)
          ? residentsData.map((res) => {
              const room = roomMap.get(String(res.room_id));
              return {
                id: String(res.id),
                userId: String(res.user_id),
                fullName: resolveName(String(res.user_id)),
                email: resolveEmail(String(res.user_id)),
                phone: resolvePhone(String(res.user_id)),
                roomId: String(res.room_id),
                roomNumber: room?.roomNumber || '-',
                roomName: room?.name || 'Kamar',
                floor: room?.floor || 1,
                checkInDate: String(res.check_in_date),
                contractEndDate: String(res.contract_end_date),
                monthlyRent: Number(room?.pricePerMonth || 0),
                active: Boolean(res.is_active),
              };
            })
          : prev.residents;

        return {
          ...prev,
          bookings: nextBookings,
          payments: nextPayments,
          bills: nextBills,
          residents: nextResidents,
        };
      });
    },
    []
  );

  const syncRoomsToSupabase = useCallback(async (): Promise<boolean> => {
    const supabase = getSupabaseClient();
    if (!supabase) return false;

    const unsynced = state.rooms.filter((r) => !isUuid(r.id));
    if (unsynced.length > 0) {
      const payloads = unsynced.map((r) => ({
        room_number: r.roomNumber,
        floor: r.floor,
        name: r.name,
        price_per_month: r.pricePerMonth,
        deposit: r.deposit,
        size_sqm: r.sizeSqm,
        facilities: r.facilities,
        rules: r.rules,
        status: r.status,
        photo_url: r.photoUrl,
        gallery_urls: r.galleryUrls,
        description: r.description,
        updated_at: new Date().toISOString(),
      }));

      const { error } = await supabase.from('rooms').upsert(payloads, { onConflict: 'room_number' });
      if (error) {
        addToast({
          type: 'error',
          title: 'Gagal Sinkronisasi Kamar',
          description: error.message,
        });
        return false;
      }
    }

    const { data: freshRooms, error: fetchErr } = await supabase
      .from('rooms')
      .select('*')
      .order('floor', { ascending: true })
      .order('room_number', { ascending: true });

    if (fetchErr) {
      addToast({ type: 'error', title: 'Gagal Memuat Kamar Supabase', description: fetchErr.message });
      return false;
    }

    if (freshRooms && freshRooms.length > 0) {
      const mapped = mapSupabaseRooms(freshRooms);
      setState((prev) => ({ ...prev, rooms: mapped }));
      addToast({
        type: 'success',
        title: 'Kamar Tersinkron ke Supabase',
        description: `${mapped.length} unit kamar kini siap dipesan dan dibayar QRIS.`,
      });
    }
    return true;
  }, [state.rooms, addToast]);

  // Sync rooms & user records from Supabase when connected
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) return;

    const syncPublicFromSupabase = async () => {
      let currentRooms: Room[] = [];
      const { data: roomsData } = await supabase
        .from('rooms')
        .select('*')
        .order('floor', { ascending: true })
        .order('room_number', { ascending: true });

      if (roomsData && roomsData.length > 0) {
        currentRooms = mapSupabaseRooms(roomsData);
        setState((prev) => ({ ...prev, rooms: currentRooms }));
      }

      const { data: settingsData } = await supabase
        .from('kos_settings')
        .select('*')
        .eq('id', 1)
        .single();

      if (settingsData) {
        setState((prev) => ({
          ...prev,
          settings: {
            kosName:
              !settingsData.kos_name ||
              settingsData.kos_name === 'KosKu Residence' ||
              settingsData.kos_name === 'KosKu'
                ? INITIAL_SETTINGS.kosName
                : settingsData.kos_name,
            tagline: settingsData.tagline || prev.settings.tagline,
            address: settingsData.address || prev.settings.address,
            telegramUsername:
              !settingsData.telegram_username ||
              settingsData.telegram_username === 'kosku_admin'
                ? INITIAL_SETTINGS.telegramUsername
                : settingsData.telegram_username,
            qrisMerchantName:
              !settingsData.qris_image_url &&
              settingsData.qris_merchant_name === 'KOSKU RESIDENCE ID'
                ? prev.settings.qrisMerchantName
                : settingsData.qris_merchant_name || prev.settings.qrisMerchantName,
            qrisImageUrl: settingsData.qris_image_url || prev.settings.qrisImageUrl,
            qrisExpiryHours: Number(settingsData.qris_expiry_hours || prev.settings.qrisExpiryHours),
            qrisActive: Boolean(settingsData.qris_active ?? prev.settings.qrisActive),
            heroImageUrl: settingsData.hero_image_url || prev.settings.heroImageUrl,
            heroLocationLabel:
              settingsData.hero_location_label || prev.settings.heroLocationLabel,
            strategicHighlights:
              Array.isArray(settingsData.strategic_highlights) &&
              settingsData.strategic_highlights.length > 0
                ? settingsData.strategic_highlights
                : prev.settings.strategicHighlights,
            mapLat: settingsData.map_lat || prev.settings.mapLat,
            mapLng: settingsData.map_lng || prev.settings.mapLng,
            googleMapsUrl: settingsData.google_maps_url ?? prev.settings.googleMapsUrl,
            mapAccessLeft: settingsData.map_access_left || prev.settings.mapAccessLeft,
            mapAccessRight: settingsData.map_access_right || prev.settings.mapAccessRight,
          },
        }));
      }

      const { data: facData, error: facErr } = await supabase
        .from('facilities')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!facErr && Array.isArray(facData)) {
        setState((prev) => ({
          ...prev,
          facilities: facData.map((f) => ({
            id: f.id,
            name: f.name,
            category: f.category === 'Kamar' ? 'Kamar' : 'Umum',
            description: f.description || '',
            iconKey: (f.icon_key || 'shield') as FacilityItem['iconKey'],
          })),
        }));
      }

      const { data: galData, error: galErr } = await supabase
        .from('gallery_items')
        .select('*')
        .order('sort_order', { ascending: true });
      if (!galErr && Array.isArray(galData)) {
        setState((prev) => ({
          ...prev,
          gallery: galData.map((g) => ({
            id: g.id,
            title: g.title,
            category: g.category || 'Fasilitas Umum',
            imageUrl: g.image_url,
          })),
        }));
      }

      const { data: testiData, error: testiErr } = await supabase
        .from('testimonials')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });
      if (!testiErr && Array.isArray(testiData)) {
        setState((prev) => ({
          ...prev,
          testimonials: testiData.map((t) => ({
            id: String(t.id),
            name: String(t.name),
            role: String(t.role || 'Penghuni SE KOST'),
            quote: String(t.quote),
          })),
        }));
      }

      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .maybeSingle();

        const isAdminRole = String(profile?.role || '').trim().toLowerCase() === 'admin';
        const syncedUser: UserProfile = {
          id: session.user.id,
          fullName:
            profile?.full_name ||
            (session.user.user_metadata?.full_name as string | undefined) ||
            session.user.email?.split('@')[0] ||
            'Pengguna',
          email: session.user.email || '',
          phone: profile?.phone || (session.user.user_metadata?.phone as string | undefined) || '',
          emergencyContact: profile?.emergency_contact || '',
          role: isAdminRole ? 'admin' : 'customer',
          avatarInitials: (profile?.full_name || session.user.email || 'U')
            .slice(0, 2)
            .toUpperCase(),
        };
        setState((prev) => ({ ...prev, currentUser: syncedUser }));

        // If admin and Supabase rooms table is still empty, auto-seed INITIAL_ROOMS
        if (isAdminRole && currentRooms.length === 0) {
          const seedPayloads = INITIAL_ROOMS.map((r) => ({
            room_number: r.roomNumber,
            floor: r.floor,
            name: r.name,
            price_per_month: r.pricePerMonth,
            deposit: r.deposit,
            size_sqm: r.sizeSqm,
            facilities: r.facilities,
            rules: r.rules,
            status: r.status,
            photo_url: r.photoUrl,
            gallery_urls: r.galleryUrls,
            description: r.description,
          }));
          const { data: seeded } = await supabase
            .from('rooms')
            .upsert(seedPayloads, { onConflict: 'room_number' })
            .select('*');
          if (seeded && seeded.length > 0) {
            currentRooms = mapSupabaseRooms(seeded);
            setState((prev) => ({ ...prev, rooms: currentRooms }));
          }
        }

        await syncUserRecordsFromSupabase(syncedUser, currentRooms);
      }
    };

    syncPublicFromSupabase();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT' || !session?.user) {
        if (event === 'SIGNED_OUT') {
          setState((prev) => ({
            ...prev,
            currentUser: null,
            bookings: [],
            payments: [],
            bills: [],
            residents: [],
          }));
          setModeState('public');
        }
        return;
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle();

      const isAdminRole = String(profile?.role || '').trim().toLowerCase() === 'admin';
      const syncedUser: UserProfile = {
        id: session.user.id,
        fullName:
          profile?.full_name ||
          (session.user.user_metadata?.full_name as string | undefined) ||
          session.user.email?.split('@')[0] ||
          'Pengguna',
        email: session.user.email || '',
        phone: profile?.phone || (session.user.user_metadata?.phone as string | undefined) || '',
        emergencyContact: profile?.emergency_contact || '',
        role: isAdminRole ? 'admin' : 'customer',
        avatarInitials: (profile?.full_name || session.user.email || 'U')
          .slice(0, 2)
          .toUpperCase(),
      };
      setState((prev) => ({ ...prev, currentUser: syncedUser }));

      const { data: latestRoomsRows } = await supabase
        .from('rooms')
        .select('*')
        .order('floor', { ascending: true })
        .order('room_number', { ascending: true });
      const latestRooms = latestRoomsRows?.length ? mapSupabaseRooms(latestRoomsRows) : [];
      if (latestRooms.length > 0) {
        setState((prev) => ({ ...prev, rooms: latestRooms }));
      }
      await syncUserRecordsFromSupabase(syncedUser, latestRooms);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [syncUserRecordsFromSupabase]);

  const setMode = useCallback(
    (nextMode: 'public' | 'admin') => {
      if (nextMode === 'admin' && state.currentUser?.role !== 'admin') {
        addToast({
          type: 'error',
          title: 'Akses Ditolak',
          description: 'Panel Admin hanya dapat diakses oleh akun pengelola SE KOST.',
        });
        return;
      }
      setModeState(nextMode);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.currentUser, addToast]
  );

  const navigatePublic = useCallback((page: PublicPage, roomId?: string) => {
    if (roomId) setSelectedRoomId(roomId);
    setModeState('public');
    setPublicPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const openAuthModal = useCallback((modalMode: 'login' | 'register', pendingRoomId?: string) => {
    if (pendingRoomId) setPendingBookingRoomId(pendingRoomId);
    setAuthModalMode(modalMode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const openQrisModal = useCallback((paymentId: string) => {
    setActiveQrisPaymentId(paymentId);
  }, []);

  const closeQrisModal = useCallback(() => {
    setActiveQrisPaymentId(null);
  }, []);

  const completePostLoginRedirect = useCallback(
    (user: UserProfile) => {
      setAuthModalOpen(false);
      if (user.role === 'admin' && !pendingBookingRoomId) {
        setModeState('admin');
        addToast({
          type: 'success',
          title: `Selamat datang, ${user.fullName}`,
          description: 'Masuk ke Panel Manajemen SE KOST.',
        });
        return;
      }

      if (pendingBookingRoomId) {
        setSelectedRoomId(pendingBookingRoomId);
        setPendingBookingRoomId(null);
        setModeState('public');
        setPublicPage('pesan-kamar');
        addToast({
          type: 'success',
          title: 'Berhasil Masuk',
          description: 'Silakan lengkapi formulir pemesanan kamar Anda.',
        });
      } else {
        addToast({
          type: 'success',
          title: `Halo, ${user.fullName}`,
          description: 'Akun Anda siap digunakan untuk memesan kamar.',
        });
      }
    },
    [pendingBookingRoomId, addToast]
  );

  const translateAuthError = (rawMessage?: string): string => {
    const msg = (rawMessage || '').toLowerCase();
    if (msg.includes('invalid login credentials')) {
      return 'Email atau kata sandi salah, atau akun email belum diverifikasi. Periksa kembali penulisan (hindari salah ketik), cek kotak masuk/spam email untuk link verifikasi, atau gunakan "Lupa Kata Sandi".';
    }
    if (msg.includes('email not confirmed')) {
      return 'Email Anda belum diverifikasi. Silakan klik tautan konfirmasi di kotak masuk/spam email Anda, atau kirim ulang email verifikasi.';
    }
    if (msg.includes('already registered') || msg.includes('already been registered')) {
      return 'Email ini sudah terdaftar. Silakan masuk menggunakan kata sandi Anda atau gunakan Lupa Kata Sandi.';
    }
    if (msg.includes('rate limit') || msg.includes('too many requests') || msg.includes('for security purposes')) {
      return 'Terlalu banyak percobaan dalam waktu singkat. Silakan tunggu 1-2 menit lalu coba lagi.';
    }
    if (msg.includes('password should be at least')) {
      return 'Kata sandi minimal 6 karakter.';
    }
    return rawMessage || 'Terjadi kendala saat memproses autentikasi.';
  };

  const loginWithEmail = useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        const msg = 'Masukkan email dan kata sandi.';
        addToast({ type: 'error', title: 'Data belum lengkap', description: msg });
        return { ok: false, errorMessage: msg };
      }

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error || !data.user) {
          const translated = translateAuthError(error?.message);
          const unconfirmed = (error?.message || '').toLowerCase().includes('email not confirmed');
          addToast({
            type: 'error',
            title: 'Gagal Masuk',
            description: translated,
          });
          return { ok: false, needsEmailVerification: unconfirmed, errorMessage: translated };
        }
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .maybeSingle();

        if (profileError) {
          addToast({
            type: 'warning',
            title: 'Gagal Membaca Profil Supabase',
            description: profileError.message,
          });
        }

        const isAdminRole = String(profile?.role || '').trim().toLowerCase() === 'admin';
        const userObj: UserProfile = {
          id: data.user.id,
          fullName:
            profile?.full_name ||
            (data.user.user_metadata?.full_name as string | undefined) ||
            cleanEmail.split('@')[0],
          email: data.user.email || cleanEmail,
          phone: profile?.phone || (data.user.user_metadata?.phone as string | undefined) || '',
          emergencyContact: profile?.emergency_contact || '',
          role: isAdminRole ? 'admin' : 'customer',
          avatarInitials: (profile?.full_name || cleanEmail).slice(0, 2).toUpperCase(),
        };
        setState((prev) => ({ ...prev, currentUser: userObj }));
        completePostLoginRedirect(userObj);
        return { ok: true };
      }

      // Preview mode authentication
      if (cleanEmail === DEMO_ADMIN_USER.email) {
        setState((prev) => ({ ...prev, currentUser: DEMO_ADMIN_USER }));
        completePostLoginRedirect(DEMO_ADMIN_USER);
        return { ok: true };
      }

      const matched = state.customers.find((c) => c.email.toLowerCase() === cleanEmail);
      const userObj: UserProfile =
        matched || {
          id: `user-${Date.now()}`,
          fullName: cleanEmail.split('@')[0].replace(/[._]/g, ' '),
          email: cleanEmail,
          phone: '081200001111',
          emergencyContact: '',
          role: 'customer',
          avatarInitials: cleanEmail.slice(0, 2).toUpperCase(),
        };

      setState((prev) => ({
        ...prev,
        customers: matched ? prev.customers : [...prev.customers, userObj],
        currentUser: userObj,
      }));
      completePostLoginRedirect(userObj);
      return { ok: true };
    },
    [state.customers, addToast, completePostLoginRedirect]
  );

  const registerCustomer = useCallback(
    async (
      fullName: string,
      email: string,
      phone: string,
      password: string
    ): Promise<AuthActionResult> => {
      const cleanName = fullName.trim();
      const cleanEmail = email.trim().toLowerCase();
      const cleanPhone = phone.trim();

      if (cleanName.length < 2 || !cleanEmail.includes('@') || cleanPhone.length < 8 || password.length < 6) {
        const msg = 'Pastikan nama lengkap, email valid, nomor HP aktif, dan kata sandi minimal 6 karakter.';
        addToast({
          type: 'error',
          title: 'Periksa Data Pendaftaran',
          description: msg,
        });
        return { ok: false, errorMessage: msg };
      }

      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: cleanName,
              phone: cleanPhone,
            },
          },
        });
        if (error || !data.user) {
          const translated = translateAuthError(error?.message);
          addToast({
            type: 'error',
            title: 'Pendaftaran Gagal',
            description: translated,
          });
          return { ok: false, errorMessage: translated };
        }

        // Supabase returns empty identities[] if email is already registered when email confirmation is ON
        if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
          const dupMsg =
            'Email ini sudah terdaftar sebelumnya. Silakan masuk di tab Masuk menggunakan kata sandi lama, atau klik "Lupa Kata Sandi" untuk membuat kata sandi baru.';
          addToast({
            type: 'warning',
            title: 'Email Sudah Terdaftar',
            description: dupMsg,
          });
          return { ok: false, errorMessage: dupMsg };
        }

        if (!data.session) {
          addToast({
            type: 'info',
            title: 'Verifikasi Email Diperlukan',
            description:
              'Tautan konfirmasi telah dikirim ke email Anda. Klik tautan tersebut sebelum login.',
          });
          return { ok: true, needsEmailVerification: true };
        }

        const newUser: UserProfile = {
          id: data.user.id,
          fullName: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          emergencyContact: '',
          role: 'customer',
          avatarInitials: cleanName.slice(0, 2).toUpperCase(),
        };
        setState((prev) => ({ ...prev, currentUser: newUser }));
        completePostLoginRedirect(newUser);
        return { ok: true };
      }

      const newUser: UserProfile = {
        id: `user-${Date.now()}`,
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        emergencyContact: '',
        role: 'customer',
        avatarInitials: cleanName
          .split(' ')
          .map((w) => w[0])
          .join('')
          .slice(0, 2)
          .toUpperCase(),
      };
      setState((prev) => ({
        ...prev,
        customers: [...prev.customers, newUser],
        currentUser: newUser,
      }));
      completePostLoginRedirect(newUser);
      return { ok: true };
    },
    [addToast, completePostLoginRedirect]
  );

  const resendVerificationEmail = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const supabase = getSupabaseClient();
      if (!supabase || !cleanEmail) {
        return { ok: false, errorMessage: 'Masukkan email yang valid.' };
      }
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: cleanEmail,
        options: {
          emailRedirectTo: window.location.origin,
        },
      });
      if (error) {
        const msg = translateAuthError(error.message);
        addToast({ type: 'error', title: 'Gagal Kirim Ulang', description: msg });
        return { ok: false, errorMessage: msg };
      }
      addToast({
        type: 'success',
        title: 'Email Verifikasi Dikirim Ulang',
        description: `Silakan cek kotak masuk atau folder spam pada ${cleanEmail}.`,
      });
      return { ok: true };
    },
    [addToast]
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const cleanEmail = email.trim().toLowerCase();
      const supabase = getSupabaseClient();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, errorMessage: 'Masukkan alamat email yang valid.' };
      }
      if (!supabase) {
        return { ok: true };
      }
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: window.location.origin,
      });
      if (error) {
        const msg = translateAuthError(error.message);
        addToast({ type: 'error', title: 'Gagal Mengirim Reset Sandi', description: msg });
        return { ok: false, errorMessage: msg };
      }
      addToast({
        type: 'success',
        title: 'Tautan Reset Terkirim',
        description: `Periksa kotak masuk atau spam pada ${cleanEmail} untuk mengatur ulang kata sandi.`,
      });
      return { ok: true };
    },
    [addToast]
  );

  const quickDemoLogin = useCallback(
    (role: 'customer' | 'admin') => {
      const targetUser = role === 'admin' ? DEMO_ADMIN_USER : state.customers[0] || INITIAL_CUSTOMERS[0];
      setState((prev) => ({ ...prev, currentUser: targetUser }));
      completePostLoginRedirect(targetUser);
    },
    [state.customers, completePostLoginRedirect]
  );

  const logout = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
      setState((prev) => ({
        ...prev,
        currentUser: null,
        bookings: [],
        payments: [],
        bills: [],
        residents: [],
      }));
    } else {
      setState((prev) => ({ ...prev, currentUser: null }));
    }
    setModeState('public');
    setPublicPage('beranda');
    addToast({ type: 'info', title: 'Anda telah keluar', description: 'Sesi akun berhasil diakhiri.' });
  }, [addToast]);

  const updateProfile = useCallback(
    async (updates: Partial<Pick<UserProfile, 'fullName' | 'phone' | 'emergencyContact'>>) => {
      const current = state.currentUser;
      if (!current) return;

      const nextFullName = updates.fullName ?? current.fullName;
      const nextPhone = updates.phone ?? current.phone;
      const nextEmergency = updates.emergencyContact ?? current.emergencyContact;
      const nextInitials = (nextFullName.trim() || current.email || 'U')
        .slice(0, 2)
        .toUpperCase();

      const supabase = getSupabaseClient();
      if (supabase && isUuid(current.id)) {
        const { error } = await supabase
          .from('profiles')
          .update({
            full_name: nextFullName,
            phone: nextPhone,
            emergency_contact: nextEmergency,
            updated_at: new Date().toISOString(),
          })
          .eq('id', current.id);
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Menyimpan Profil ke Supabase',
            description: error.message,
          });
          return;
        }
      }

      setState((prev) => {
        if (!prev.currentUser) return prev;
        const updatedUser: UserProfile = {
          ...prev.currentUser,
          fullName: nextFullName,
          phone: nextPhone,
          emergencyContact: nextEmergency,
          avatarInitials: nextInitials,
        };
        return {
          ...prev,
          currentUser: updatedUser,
          customers: prev.customers.map((c) => (c.id === updatedUser.id ? updatedUser : c)),
        };
      });
      addToast({ type: 'success', title: 'Profil Diperbarui', description: 'Data akun Anda telah disimpan.' });
    },
    [state.currentUser, addToast]
  );

  const startBookingFlow = useCallback(
    (roomId: string) => {
      const room = state.rooms.find((r) => r.id === roomId);
      if (!room || room.status !== 'Tersedia') {
        addToast({
          type: 'warning',
          title: 'Kamar Tidak Tersedia',
          description: 'Silakan pilih kamar lain yang berstatus Tersedia.',
        });
        return;
      }

      if (!state.currentUser) {
        openAuthModal('login', roomId);
        addToast({
          type: 'info',
          title: 'Masuk Diperlukan',
          description: 'Silakan masuk atau daftar terlebih dahulu untuk memesan kamar.',
        });
        return;
      }

      setSelectedRoomId(roomId);
      setModeState('public');
      setPublicPage('pesan-kamar');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [state.rooms, state.currentUser, openAuthModal, addToast]
  );

  const createBookingAndPayment = useCallback(
    async (input: CreateBookingInput): Promise<PaymentTransaction | null> => {
      if (!state.currentUser) {
        openAuthModal('login', input.roomId);
        return null;
      }
      if (!state.settings.qrisActive) {
        addToast({
          type: 'warning',
          title: 'Pembayaran QRIS Nonaktif',
          description: 'Admin sedang menonaktifkan pembayaran QRIS sementara. Hubungi admin via Telegram.',
        });
        return null;
      }

      const room = state.rooms.find((r) => r.id === input.roomId);
      if (!room || room.status !== 'Tersedia') {
        addToast({
          type: 'error',
          title: 'Kamar Sudah Tidak Tersedia',
          description: 'Kamar ini baru saja dipesan atau ditahan oleh calon penghuni lain.',
        });
        return null;
      }

      const duration = Math.min(24, Math.max(1, Math.round(input.durationMonths)));

      // If Supabase is connected, ensure valid UUID room_id and call the secure atomic RPC
      const supabase = getSupabaseClient();
      if (supabase) {
        let targetRoomId = input.roomId;
        if (!isUuid(targetRoomId)) {
          const { data: matchedRoom } = await supabase
            .from('rooms')
            .select('id, status')
            .eq('room_number', room.roomNumber)
            .maybeSingle();

          if (matchedRoom?.id && isUuid(matchedRoom.id)) {
            targetRoomId = matchedRoom.id;
            setSelectedRoomId(matchedRoom.id);
            setState((prev) => ({
              ...prev,
              rooms: prev.rooms.map((r) =>
                r.roomNumber === room.roomNumber ? { ...r, id: matchedRoom.id } : r
              ),
            }));
          } else {
            addToast({
              type: 'error',
              title: 'Kamar Belum Tersinkron ke Database',
              description:
                'Kamar ini baru tersimpan di lokal. Admin perlu membuka Panel Admin → Kamar lalu klik "Sinkronkan Kamar ke Supabase".',
            });
            return null;
          }
        }

        const { data, error } = await supabase.rpc('create_booking_and_hold_room', {
          p_room_id: targetRoomId,
          p_check_in_date: input.checkInDate,
          p_duration_months: duration,
          p_notes: input.notes.trim(),
        });
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Membuat Pesanan',
            description: error.message,
          });
          return null;
        }
        if (data) {
          const totalAmount = Number(data.total_amount);
          const bookingObj: Booking = {
            id: data.booking_id,
            bookingCode: data.booking_code,
            userId: state.currentUser.id,
            userName: state.currentUser.fullName,
            userPhone: state.currentUser.phone,
            roomId: targetRoomId,
            roomNumber: room.roomNumber,
            roomName: room.name,
            floor: room.floor,
            checkInDate: input.checkInDate,
            durationMonths: duration,
            notes: input.notes.trim(),
            roomPrice: room.pricePerMonth,
            depositAmount: room.deposit,
            totalAmount,
            bookingStatus: 'Menunggu Pembayaran',
            paymentStatus: 'Belum Bayar',
            paymentMethod: 'QRIS',
            heldUntil: data.held_until,
            createdAt: new Date().toISOString(),
          };
          const paymentObj: PaymentTransaction = {
            id: data.payment_id,
            paymentCode: data.payment_code,
            bookingId: data.booking_id,
            orderCode: data.booking_code,
            userId: state.currentUser.id,
            userName: state.currentUser.fullName,
            roomId: targetRoomId,
            roomNumber: room.roomNumber,
            roomName: room.name,
            floor: room.floor,
            amount: totalAmount,
            method: 'QRIS',
            status: 'Belum Bayar',
            qrisPayload: data.qris_payload,
            expiresAt: data.held_until,
            paidAt: null,
            verifiedBy: null,
            createdAt: new Date().toISOString(),
          };
          setState((prev) => ({
            ...prev,
            rooms: prev.rooms.map((r) =>
              r.id === targetRoomId || r.id === room.id
                ? { ...r, id: targetRoomId, status: 'Ditahan', heldUntil: data.held_until }
                : r
            ),
            bookings: [bookingObj, ...prev.bookings],
            payments: [paymentObj, ...prev.payments],
          }));
          setActiveQrisPaymentId(paymentObj.id);
          return paymentObj;
        }
      }

      // Local reactive state atomic calculation (authoritative from room state)
      const now = Date.now();
      const expiryMs = (state.settings.qrisExpiryHours || 24) * 3600 * 1000;
      const heldUntil = new Date(now + expiryMs).toISOString();
      const totalAmount = room.pricePerMonth * duration + room.deposit;
      const seq = String(state.bookings.length + 1).padStart(4, '0');
      const bookingCode = `KOS-2026-${seq}`;
      const paymentCode = `QRIS-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${Math.floor(
        1000 + Math.random() * 9000
      )}`;
      const bookingId = `book-${now}`;
      const paymentId = `pay-${now}`;

      const newBooking: Booking = {
        id: bookingId,
        bookingCode,
        userId: state.currentUser.id,
        userName: state.currentUser.fullName,
        userPhone: state.currentUser.phone,
        roomId: room.id,
        roomNumber: room.roomNumber,
        roomName: room.name,
        floor: room.floor,
        checkInDate: input.checkInDate,
        durationMonths: duration,
        notes: input.notes.trim(),
        roomPrice: room.pricePerMonth,
        depositAmount: room.deposit,
        totalAmount,
        bookingStatus: 'Menunggu Pembayaran',
        paymentStatus: 'Belum Bayar',
        paymentMethod: 'QRIS',
        heldUntil,
        createdAt: new Date(now).toISOString(),
      };

      const newPayment: PaymentTransaction = {
        id: paymentId,
        paymentCode,
        bookingId,
        orderCode: bookingCode,
        userId: state.currentUser.id,
        userName: state.currentUser.fullName,
        roomId: room.id,
        roomNumber: room.roomNumber,
        roomName: room.name,
        floor: room.floor,
        amount: totalAmount,
        method: 'QRIS',
        status: 'Belum Bayar',
        qrisPayload: buildQrisPayload(state.settings.qrisMerchantName, bookingCode, totalAmount),
        expiresAt: heldUntil,
        paidAt: null,
        verifiedBy: null,
        createdAt: new Date(now).toISOString(),
      };

      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === room.id ? { ...r, status: 'Ditahan', heldUntil } : r
        ),
        bookings: [newBooking, ...prev.bookings],
        payments: [newPayment, ...prev.payments],
      }));
      setActiveQrisPaymentId(newPayment.id);
      return newPayment;
    },
    [state.currentUser, state.rooms, state.settings, state.bookings.length, openAuthModal, addToast]
  );

  const reopenBookingQris = useCallback(
    (bookingId: string) => {
      const existingPayment = state.payments.find(
        (p) => p.bookingId === bookingId && p.status !== 'Lunas'
      );
      if (existingPayment) {
        setActiveQrisPaymentId(existingPayment.id);
        return;
      }
      const booking = state.bookings.find((b) => b.id === bookingId);
      if (!booking) return;

      const now = Date.now();
      const expiresAt = new Date(now + (state.settings.qrisExpiryHours || 24) * 3600 * 1000).toISOString();
      const newPay: PaymentTransaction = {
        id: `pay-${now}`,
        paymentCode: `QRIS-${Math.floor(100000 + Math.random() * 900000)}`,
        bookingId: booking.id,
        orderCode: booking.bookingCode,
        userId: booking.userId,
        userName: booking.userName,
        roomId: booking.roomId,
        roomNumber: booking.roomNumber,
        roomName: booking.roomName,
        floor: booking.floor,
        amount: booking.totalAmount,
        method: 'QRIS',
        status: 'Belum Bayar',
        qrisPayload: buildQrisPayload(state.settings.qrisMerchantName, booking.bookingCode, booking.totalAmount),
        expiresAt,
        paidAt: null,
        verifiedBy: null,
        createdAt: new Date(now).toISOString(),
      };
      setState((prev) => ({ ...prev, payments: [newPay, ...prev.payments] }));
      setActiveQrisPaymentId(newPay.id);
    },
    [state.payments, state.bookings, state.settings]
  );

  const openBillQris = useCallback(
    (billId: string) => {
      const existing = state.payments.find((p) => p.billId === billId && p.status === 'Belum Bayar');
      if (existing) {
        setActiveQrisPaymentId(existing.id);
        return;
      }
      const bill = state.bills.find((b) => b.id === billId);
      if (!bill) return;

      const now = Date.now();
      const expiresAt = new Date(now + (state.settings.qrisExpiryHours || 24) * 3600 * 1000).toISOString();
      const newPay: PaymentTransaction = {
        id: `pay-${now}`,
        paymentCode: `QRIS-${Math.floor(100000 + Math.random() * 900000)}`,
        billId: bill.id,
        orderCode: bill.billCode,
        userId: bill.userId,
        userName: bill.userName,
        roomId: bill.roomId,
        roomNumber: bill.roomNumber,
        roomName: bill.roomName,
        floor: bill.floor,
        amount: bill.amount,
        method: 'QRIS',
        status: 'Belum Bayar',
        qrisPayload: buildQrisPayload(state.settings.qrisMerchantName, bill.billCode, bill.amount),
        expiresAt,
        paidAt: null,
        verifiedBy: null,
        createdAt: new Date(now).toISOString(),
      };
      setState((prev) => ({ ...prev, payments: [newPay, ...prev.payments] }));
      setActiveQrisPaymentId(newPay.id);
    },
    [state.payments, state.bills, state.settings]
  );

  const regenerateQrisForPayment = useCallback(
    (paymentId: string): PaymentTransaction | null => {
      const target = state.payments.find((p) => p.id === paymentId);
      if (!target) return null;

      // Verify room is still available or held by this booking
      if (target.bookingId) {
        const room = state.rooms.find((r) => r.id === target.roomId);
        if (room && room.status === 'Terisi') {
          addToast({
            type: 'error',
            title: 'Kamar Sudah Terisi',
            description: 'Kamar ini sudah terisi oleh penghuni lain.',
          });
          return null;
        }
      }

      const now = Date.now();
      const newExpiry = new Date(now + (state.settings.qrisExpiryHours || 24) * 3600 * 1000).toISOString();
      const updatedTx: PaymentTransaction = {
        ...target,
        id: `pay-${now}`,
        paymentCode: `QRIS-${Math.floor(100000 + Math.random() * 900000)}`,
        status: 'Belum Bayar',
        expiresAt: newExpiry,
        qrisPayload: buildQrisPayload(state.settings.qrisMerchantName, target.orderCode, target.amount),
        createdAt: new Date(now).toISOString(),
      };

      setState((prev) => ({
        ...prev,
        payments: [updatedTx, ...prev.payments.filter((p) => p.id !== paymentId)],
        bookings: prev.bookings.map((b) =>
          b.id === target.bookingId
            ? {
                ...b,
                bookingStatus: 'Menunggu Pembayaran',
                paymentStatus: 'Belum Bayar',
                heldUntil: newExpiry,
              }
            : b
        ),
        rooms: target.bookingId
          ? prev.rooms.map((r) =>
              r.id === target.roomId ? { ...r, status: 'Ditahan', heldUntil: newExpiry } : r
            )
          : prev.rooms,
      }));
      setActiveQrisPaymentId(updatedTx.id);
      return updatedTx;
    },
    [state.payments, state.rooms, state.settings, addToast]
  );

  const submitCustomerQrisConfirmation = useCallback(
    async (paymentId: string): Promise<boolean> => {
      const nowIso = new Date().toISOString();
      const supabase = getSupabaseClient();
      if (supabase) {
        if (!isUuid(paymentId)) {
          addToast({
            type: 'error',
            title: 'ID Pembayaran Tidak Valid',
            description: 'Silakan buat ulang pesanan agar tersinkronisasi dengan Supabase.',
          });
          return false;
        }
        const { error } = await supabase.rpc('submit_qris_payment_confirmation', {
          p_payment_id: paymentId,
        });
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Mengirim Konfirmasi',
            description: error.message,
          });
          return false;
        }
      }

      setState((prev) => {
        const tx = prev.payments.find((p) => p.id === paymentId);
        if (!tx) return prev;
        return {
          ...prev,
          payments: prev.payments.map((p) =>
            p.id === paymentId ? { ...p, customerConfirmedAt: nowIso } : p
          ),
          bookings: tx.bookingId
            ? prev.bookings.map((b) =>
                b.id === tx.bookingId && b.bookingStatus === 'Menunggu Pembayaran'
                  ? { ...b, bookingStatus: 'Menunggu Persetujuan' }
                  : b
              )
            : prev.bookings,
        };
      });

      addToast({
        type: 'info',
        title: 'Konfirmasi Transfer Terkirim',
        description: 'Admin akan mengecek mutasi QRIS dan mengubah status menjadi Lunas.',
      });
      return true;
    },
    [addToast]
  );

  const completePaymentSuccess = useCallback(
    async (paymentId: string, verifiedBy: 'webhook_qris' | 'admin_manual' = 'webhook_qris') => {
      const nowIso = new Date().toISOString();
      const txTarget = state.payments.find((p) => p.id === paymentId);
      const bookingTarget = txTarget?.bookingId
        ? state.bookings.find((b) => b.id === txTarget.bookingId)
        : undefined;

      const supabase = getSupabaseClient();
      if (supabase && isUuid(paymentId)) {
        const { error: payErr } = await supabase
          .from('payments')
          .update({ status: 'Lunas', paid_at: nowIso, verified_by: verifiedBy })
          .eq('id', paymentId);
        if (payErr) {
          addToast({
            type: 'error',
            title: 'Gagal Memperbarui Pembayaran Supabase',
            description: payErr.message,
          });
          return;
        }
        if (txTarget?.bookingId && isUuid(txTarget.bookingId)) {
          await supabase
            .from('bookings')
            .update({
              payment_status: 'Lunas',
              booking_status:
                bookingTarget?.bookingStatus === 'Menunggu Pembayaran'
                  ? 'Menunggu Persetujuan'
                  : bookingTarget?.bookingStatus || 'Menunggu Persetujuan',
              updated_at: nowIso,
            })
            .eq('id', txTarget.bookingId);
        }
        if (txTarget?.bookingId && isUuid(txTarget.roomId)) {
          await supabase
            .from('rooms')
            .update({ status: 'Terisi', held_until: null, updated_at: nowIso })
            .eq('id', txTarget.roomId);
        }
        if (txTarget?.billId && isUuid(txTarget.billId)) {
          await supabase.from('bills').update({ status: 'Lunas' }).eq('id', txTarget.billId);
        }
        if (
          bookingTarget &&
          isUuid(bookingTarget.userId) &&
          isUuid(bookingTarget.roomId) &&
          !state.residents.some(
            (res) =>
              res.roomId === bookingTarget.roomId && res.userId === bookingTarget.userId && res.active
          )
        ) {
          const checkIn = new Date(bookingTarget.checkInDate || nowIso);
          const contractEnd = new Date(checkIn);
          contractEnd.setMonth(contractEnd.getMonth() + bookingTarget.durationMonths);
          await supabase.from('residents').insert({
            user_id: bookingTarget.userId,
            room_id: bookingTarget.roomId,
            check_in_date: bookingTarget.checkInDate,
            contract_end_date: contractEnd.toISOString().slice(0, 10),
            is_active: true,
          });
        }
      }

      setState((prev) => {
        const tx = prev.payments.find((p) => p.id === paymentId);
        if (!tx) return prev;

        const nextPayments = prev.payments.map((p) =>
          p.id === paymentId ? { ...p, status: 'Lunas' as const, paidAt: nowIso, verifiedBy } : p
        );

        let nextBookings = prev.bookings;
        let nextRooms = prev.rooms;
        let nextBills = prev.bills;
        let nextResidents = prev.residents;

        if (tx.bookingId) {
          const booking = prev.bookings.find((b) => b.id === tx.bookingId);
          nextBookings = prev.bookings.map((b) =>
            b.id === tx.bookingId
              ? {
                  ...b,
                  paymentStatus: 'Lunas' as const,
                  bookingStatus: b.bookingStatus === 'Menunggu Pembayaran' ? 'Menunggu Persetujuan' : b.bookingStatus,
                }
              : b
          );
          nextRooms = prev.rooms.map((r) =>
            r.id === tx.roomId ? { ...r, status: 'Terisi' as const, heldUntil: null } : r
          );

          if (booking && !prev.residents.some((res) => res.roomId === booking.roomId && res.userId === booking.userId && res.active)) {
            const checkIn = new Date(booking.checkInDate || nowIso);
            const contractEnd = new Date(checkIn);
            contractEnd.setMonth(contractEnd.getMonth() + booking.durationMonths);
            const customer = prev.customers.find((c) => c.id === booking.userId);
            nextResidents = [
              {
                id: `res-${Date.now()}`,
                userId: booking.userId,
                fullName: booking.userName,
                email: customer?.email || `${booking.userName.toLowerCase().replace(/\s+/g, '.')}@email.id`,
                phone: booking.userPhone || customer?.phone || '-',
                roomId: booking.roomId,
                roomNumber: booking.roomNumber,
                roomName: booking.roomName,
                floor: booking.floor,
                checkInDate: booking.checkInDate,
                contractEndDate: contractEnd.toISOString().slice(0, 10),
                monthlyRent: booking.roomPrice,
                active: true,
              },
              ...prev.residents,
            ];
          }
        }

        if (tx.billId) {
          nextBills = prev.bills.map((bill) =>
            bill.id === tx.billId ? { ...bill, status: 'Lunas' as const } : bill
          );
        }

        return {
          ...prev,
          payments: nextPayments,
          bookings: nextBookings,
          rooms: nextRooms,
          bills: nextBills,
          residents: nextResidents,
        };
      });

      addToast({
        type: 'success',
        title: verifiedBy === 'admin_manual' ? 'Pembayaran Ditandai Lunas' : 'Pembayaran QRIS Berhasil',
        description: 'Status pesanan dan kamar telah diperbarui secara otomatis.',
      });
    },
    [state.payments, state.bookings, state.residents, addToast]
  );

  const markPaymentFailed = useCallback((paymentId: string) => {
    setState((prev) => ({
      ...prev,
      payments: prev.payments.map((p) => (p.id === paymentId ? { ...p, status: 'Gagal' } : p)),
    }));
  }, []);

  const markPaymentExpired = useCallback((paymentId: string) => {
    setState((prev) => {
      const tx = prev.payments.find((p) => p.id === paymentId);
      if (!tx) return prev;
      return {
        ...prev,
        payments: prev.payments.map((p) => (p.id === paymentId ? { ...p, status: 'Kedaluwarsa' } : p)),
        bookings: tx.bookingId
          ? prev.bookings.map((b) =>
              b.id === tx.bookingId
                ? { ...b, bookingStatus: 'Kedaluwarsa', paymentStatus: 'Kedaluwarsa' }
                : b
            )
          : prev.bookings,
        rooms: tx.bookingId
          ? prev.rooms.map((r) => (r.id === tx.roomId ? { ...r, status: 'Tersedia', heldUntil: null } : r))
          : prev.rooms,
      };
    });
  }, []);

  // Admin CRUD Actions
  const saveRoom = useCallback(
    async (roomInput: Omit<Room, 'id'> & { id?: string }) => {
      let savedId = roomInput.id;
      const supabase = getSupabaseClient();

      if (supabase) {
        const payload = {
          room_number: roomInput.roomNumber,
          floor: roomInput.floor,
          name: roomInput.name,
          price_per_month: roomInput.pricePerMonth,
          deposit: roomInput.deposit,
          size_sqm: roomInput.sizeSqm,
          facilities: roomInput.facilities,
          rules: roomInput.rules,
          status: roomInput.status,
          photo_url: roomInput.photoUrl,
          gallery_urls: roomInput.galleryUrls,
          description: roomInput.description,
          updated_at: new Date().toISOString(),
        };

        if (isUuid(roomInput.id)) {
          const { error } = await supabase.from('rooms').update(payload).eq('id', roomInput.id);
          if (error) {
            const isEnumErr =
              error.message.includes('invalid input value for enum room_status') &&
              roomInput.status === 'Perbaikan';
            addToast({
              type: 'error',
              title: 'Gagal Memperbarui Kamar di Supabase',
              description: isEnumErr
                ? "Status 'Perbaikan' belum aktif di database Supabase. Jalankan: ALTER TYPE room_status ADD VALUE IF NOT EXISTS 'Perbaikan';"
                : error.message,
            });
            return;
          }
        } else {
          const { data, error } = await supabase
            .from('rooms')
            .upsert(payload, { onConflict: 'room_number' })
            .select('id')
            .single();
          if (error || !data?.id) {
            const isEnumErr =
              Boolean(error?.message?.includes('invalid input value for enum room_status')) &&
              roomInput.status === 'Perbaikan';
            addToast({
              type: 'error',
              title: 'Gagal Menyimpan Kamar ke Supabase',
              description: isEnumErr
                ? "Status 'Perbaikan' belum aktif di database Supabase. Jalankan: ALTER TYPE room_status ADD VALUE IF NOT EXISTS 'Perbaikan';"
                : error?.message ||
                  'Pastikan Anda sudah masuk menggunakan akun Admin Supabase agar kamar memiliki ID database yang valid.',
            });
            return;
          }
          savedId = data.id;
        }
      }

      setState((prev) => {
        if (roomInput.id) {
          return {
            ...prev,
            rooms: prev.rooms.map((r) =>
              r.id === roomInput.id ? { ...r, ...roomInput, id: savedId || r.id } : r
            ),
          };
        }
        const newRoom: Room = {
          ...roomInput,
          id: savedId || `room-${Date.now()}`,
        };
        return {
          ...prev,
          rooms: [...prev.rooms, newRoom],
        };
      });
      addToast({
        type: 'success',
        title: roomInput.id ? 'Kamar Diperbarui' : 'Kamar Baru Ditambahkan',
        description: `Kamar ${roomInput.roomNumber} langsung tampil di website publik.`,
      });
    },
    [addToast]
  );

  const updateRoomStatus = useCallback(
    async (roomId: string, status: Room['status']) => {
      const target = state.rooms.find((r) => r.id === roomId);
      if (!target) return;
      const nowIso = new Date().toISOString();
      const nextHeldUntil = status === 'Ditahan' ? target.heldUntil || null : null;

      const supabase = getSupabaseClient();
      if (supabase && isUuid(roomId)) {
        const { error } = await supabase
          .from('rooms')
          .update({
            status,
            held_until: nextHeldUntil,
            updated_at: nowIso,
          })
          .eq('id', roomId);
        if (error) {
          const isEnumErr =
            error.message.includes('invalid input value for enum room_status') &&
            status === 'Perbaikan';
          addToast({
            type: 'error',
            title: 'Gagal Mengubah Status Kamar',
            description: isEnumErr
              ? "Status 'Perbaikan' belum aktif di database Supabase. Jalankan: ALTER TYPE room_status ADD VALUE IF NOT EXISTS 'Perbaikan';"
              : error.message,
          });
          return;
        }
      }

      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) =>
          r.id === roomId ? { ...r, status, heldUntil: nextHeldUntil } : r
        ),
      }));
      addToast({
        type: 'success',
        title: `Status Kamar ${target.roomNumber} Diubah`,
        description: `Status sekarang menjadi "${status}".`,
      });
    },
    [state.rooms, addToast]
  );

  const deleteRoom = useCallback(
    async (roomId: string, force = false): Promise<DeleteRoomResult> => {
      const supabase = getSupabaseClient();
      if (supabase && isUuid(roomId)) {
        if (force) {
          // Try atomic server-side RPC first (bypasses missing DELETE policies safely via is_admin() check)
          const { error: rpcErr } = await supabase.rpc('admin_force_delete_room', {
            p_room_id: roomId,
          });

          if (rpcErr) {
            const rpcMissing =
              rpcErr.message.includes('admin_force_delete_room') &&
              (rpcErr.message.includes('Could not find') || rpcErr.message.includes('does not exist'));

            if (!rpcMissing) {
              addToast({
                type: 'error',
                title: 'Gagal Menghapus Permanen',
                description: rpcErr.message,
              });
              return { ok: false };
            }

            // Fallback: try deleting child records in FK-safe order directly
            await supabase.from('payments').delete().eq('room_id', roomId);
            await supabase.from('bills').delete().eq('room_id', roomId);
            await supabase.from('bookings').delete().eq('room_id', roomId);
            await supabase.from('residents').delete().eq('room_id', roomId);

            const { error: delErr } = await supabase.from('rooms').delete().eq('id', roomId);
            if (delErr) {
              const isFkError =
                delErr.code === '23503' || (delErr.message || '').includes('foreign key constraint');
              addToast({
                type: 'error',
                title: 'Perlu Izin SQL di Supabase',
                description: isFkError
                  ? 'Database masih menahan penghapusan riwayat pesanan/pembayaran. Jalankan SQL fungsi admin_force_delete_room di Supabase SQL Editor satu kali agar tombol Hapus Permanen aktif.'
                  : delErr.message,
              });
              return { ok: false };
            }
          }
        } else {
          const { error } = await supabase.from('rooms').delete().eq('id', roomId);
          if (error) {
            const msg = error.message || '';
            const isFkError = error.code === '23503' || msg.includes('foreign key constraint');
            if (isFkError) {
              const linkedLabel = msg.includes('residents')
                ? 'data penghuni aktif'
                : msg.includes('bookings')
                  ? 'riwayat pesanan'
                  : msg.includes('bills')
                    ? 'tagihan bulanan'
                    : msg.includes('payments')
                      ? 'riwayat pembayaran QRIS'
                      : 'riwayat transaksi lain';
              return { ok: false, needsForce: true, linkedLabel };
            }
            addToast({
              type: 'error',
              title: 'Gagal Menghapus Kamar di Supabase',
              description: msg,
            });
            return { ok: false };
          }
        }
      }

      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.filter((r) => r.id !== roomId),
        bookings: force ? prev.bookings.filter((b) => b.roomId !== roomId) : prev.bookings,
        payments: force ? prev.payments.filter((p) => p.roomId !== roomId) : prev.payments,
        bills: force ? prev.bills.filter((bl) => bl.roomId !== roomId) : prev.bills,
        residents: force ? prev.residents.filter((res) => res.roomId !== roomId) : prev.residents,
      }));
      addToast({
        type: 'info',
        title: force ? 'Kamar & Riwayat Terkait Dihapus' : 'Kamar Dihapus',
        description: force
          ? 'Kamar beserta seluruh data yang terhubung berhasil dihapus permanen.'
          : 'Data kamar telah dihapus dari sistem.',
      });
      return { ok: true };
    },
    [addToast]
  );

  const approveBooking = useCallback(
    async (bookingId: string) => {
      const target = state.bookings.find((b) => b.id === bookingId);
      const nowIso = new Date().toISOString();
      const supabase = getSupabaseClient();
      let createdResidentId = `res-${Date.now()}`;

      if (supabase && isUuid(bookingId) && target) {
        const { error } = await supabase
          .from('bookings')
          .update({ booking_status: 'Disetujui', payment_status: 'Lunas', updated_at: nowIso })
          .eq('id', bookingId);
        if (error) {
          addToast({ type: 'error', title: 'Gagal Menyetujui di Supabase', description: error.message });
          return;
        }
        await supabase
          .from('payments')
          .update({ status: 'Lunas', paid_at: nowIso, verified_by: 'admin_manual' })
          .eq('booking_id', bookingId)
          .neq('status', 'Lunas');

        if (isUuid(target.roomId)) {
          await supabase
            .from('rooms')
            .update({ status: 'Terisi', held_until: null, updated_at: nowIso })
            .eq('id', target.roomId);
        }

        const alreadyResident = state.residents.some(
          (res) => res.roomId === target.roomId && res.userId === target.userId && res.active
        );
        if (!alreadyResident && isUuid(target.userId) && isUuid(target.roomId)) {
          const checkIn = new Date(target.checkInDate || nowIso);
          const contractEnd = new Date(checkIn);
          contractEnd.setMonth(contractEnd.getMonth() + target.durationMonths);
          const { data: insertedRes } = await supabase
            .from('residents')
            .insert({
              user_id: target.userId,
              room_id: target.roomId,
              check_in_date: target.checkInDate,
              contract_end_date: contractEnd.toISOString().slice(0, 10),
              is_active: true,
            })
            .select('id')
            .maybeSingle();
          if (insertedRes?.id) {
            createdResidentId = insertedRes.id;
          }
        }
      }

      setState((prev) => {
        const booking = prev.bookings.find((b) => b.id === bookingId);
        if (!booking) return prev;
        let nextResidents = prev.residents;
        if (
          !prev.residents.some(
            (res) => res.roomId === booking.roomId && res.userId === booking.userId && res.active
          )
        ) {
          const checkIn = new Date(booking.checkInDate || nowIso);
          const contractEnd = new Date(checkIn);
          contractEnd.setMonth(contractEnd.getMonth() + booking.durationMonths);
          const customer = prev.customers.find((c) => c.id === booking.userId);
          nextResidents = [
            {
              id: createdResidentId,
              userId: booking.userId,
              fullName: booking.userName,
              email: customer?.email || `${booking.userName.toLowerCase().replace(/\s+/g, '.')}@email.id`,
              phone: booking.userPhone || customer?.phone || '-',
              roomId: booking.roomId,
              roomNumber: booking.roomNumber,
              roomName: booking.roomName,
              floor: booking.floor,
              checkInDate: booking.checkInDate,
              contractEndDate: contractEnd.toISOString().slice(0, 10),
              monthlyRent: booking.roomPrice,
              active: true,
            },
            ...prev.residents,
          ];
        }
        return {
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId ? { ...b, bookingStatus: 'Disetujui', paymentStatus: 'Lunas' } : b
          ),
          payments: prev.payments.map((p) =>
            p.bookingId === bookingId && p.status !== 'Lunas'
              ? { ...p, status: 'Lunas', paidAt: nowIso, verifiedBy: 'admin_manual' }
              : p
          ),
          rooms: prev.rooms.map((r) =>
            r.id === booking.roomId ? { ...r, status: 'Terisi', heldUntil: null } : r
          ),
          residents: nextResidents,
        };
      });
      addToast({ type: 'success', title: 'Pesanan Disetujui', description: 'Kamar kini berstatus Terisi.' });
    },
    [state.bookings, state.residents, addToast]
  );

  const rejectBooking = useCallback(
    async (bookingId: string) => {
      const target = state.bookings.find((b) => b.id === bookingId);
      const supabase = getSupabaseClient();
      if (supabase && isUuid(bookingId) && target) {
        const nowIso = new Date().toISOString();
        const { error } = await supabase
          .from('bookings')
          .update({ booking_status: 'Ditolak', updated_at: nowIso })
          .eq('id', bookingId);
        if (error) {
          addToast({ type: 'error', title: 'Gagal Menolak di Supabase', description: error.message });
          return;
        }
        if (isUuid(target.roomId)) {
          await supabase
            .from('rooms')
            .update({ status: 'Tersedia', held_until: null, updated_at: nowIso })
            .eq('id', target.roomId);
        }
      }
      setState((prev) => {
        const booking = prev.bookings.find((b) => b.id === bookingId);
        if (!booking) return prev;
        return {
          ...prev,
          bookings: prev.bookings.map((b) =>
            b.id === bookingId ? { ...b, bookingStatus: 'Ditolak' } : b
          ),
          rooms: prev.rooms.map((r) =>
            r.id === booking.roomId ? { ...r, status: 'Tersedia', heldUntil: null } : r
          ),
        };
      });
      addToast({ type: 'warning', title: 'Pesanan Ditolak', description: 'Kamar dilepaskan kembali ke status Tersedia.' });
    },
    [state.bookings, addToast]
  );

  const createMonthlyBill = useCallback(
    async (residentId: string, periodLabel: string, dueDate: string) => {
      const resident = state.residents.find((r) => r.id === residentId);
      if (!resident) return;
      const billCode = `TAG-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      let billId = `bill-${Date.now()}`;

      const supabase = getSupabaseClient();
      if (supabase && isUuid(resident.userId) && isUuid(resident.roomId)) {
        const { data, error } = await supabase
          .from('bills')
          .insert({
            bill_code: billCode,
            user_id: resident.userId,
            room_id: resident.roomId,
            period_label: periodLabel,
            due_date: dueDate,
            amount: resident.monthlyRent,
            status: 'Belum Bayar',
          })
          .select('id')
          .single();
        if (error) {
          addToast({ type: 'error', title: 'Gagal Membuat Tagihan di Supabase', description: error.message });
          return;
        }
        if (data?.id) billId = data.id;
      }

      const newBill: MonthlyBill = {
        id: billId,
        billCode,
        userId: resident.userId,
        userName: resident.fullName,
        roomId: resident.roomId,
        roomNumber: resident.roomNumber,
        roomName: resident.roomName,
        floor: resident.floor,
        periodLabel,
        dueDate,
        amount: resident.monthlyRent,
        status: 'Belum Bayar',
      };
      setState((prev) => ({ ...prev, bills: [newBill, ...prev.bills] }));
      addToast({
        type: 'success',
        title: 'Tagihan Bulanan Dibuat',
        description: `Tagihan ${periodLabel} untuk ${resident.fullName} siap dibayar via QRIS.`,
      });
    },
    [state.residents, addToast]
  );

  const addFacility = useCallback(
    async (item: Omit<FacilityItem, 'id'>) => {
      let id = `fac-${Date.now()}`;
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('facilities')
          .insert({
            name: item.name,
            category: item.category,
            description: item.description,
            icon_key: item.iconKey,
            sort_order: state.facilities.length,
          })
          .select('id')
          .single();
        if (error) {
          addToast({
            type: 'warning',
            title: 'Gagal Menyimpan Fasilitas ke Supabase',
            description: error.message,
          });
          return;
        }
        if (data?.id) id = data.id;
      }
      setState((prev) => ({
        ...prev,
        facilities: [...prev.facilities, { ...item, id }],
      }));
      addToast({ type: 'success', title: 'Fasilitas Ditambahkan' });
    },
    [state.facilities.length, addToast]
  );

  const deleteFacility = useCallback(
    async (id: string) => {
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const { error } = await supabase.from('facilities').delete().eq('id', id);
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Menghapus Fasilitas di Supabase',
            description: error.message,
          });
          return;
        }
      }
      setState((prev) => ({ ...prev, facilities: prev.facilities.filter((f) => f.id !== id) }));
    },
    [addToast]
  );

  const addGalleryItem = useCallback(
    async (item: Omit<GalleryItem, 'id'>) => {
      let id = `gal-${Date.now()}`;
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('gallery_items')
          .insert({
            title: item.title,
            category: item.category,
            image_url: item.imageUrl,
            sort_order: state.gallery.length,
          })
          .select('id')
          .single();
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Menyimpan Foto ke Supabase',
            description: error.message,
          });
          return;
        }
        if (data?.id) id = data.id;
      }
      setState((prev) => ({
        ...prev,
        gallery: [...prev.gallery, { ...item, id }],
      }));
      addToast({ type: 'success', title: 'Foto Galeri Ditambahkan' });
    },
    [state.gallery.length, addToast]
  );

  const updateGalleryItem = useCallback(
    async (
      id: string,
      updates: Partial<Pick<GalleryItem, 'title' | 'category' | 'imageUrl'>>
    ) => {
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const dbUpdates: Record<string, string> = {};
        if (updates.title !== undefined) dbUpdates.title = updates.title;
        if (updates.category !== undefined) dbUpdates.category = updates.category;
        if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl;
        const { error } = await supabase.from('gallery_items').update(dbUpdates).eq('id', id);
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Memperbarui Foto di Supabase',
            description: error.message,
          });
          return;
        }
      }
      setState((prev) => ({
        ...prev,
        gallery: prev.gallery.map((g) => (g.id === id ? { ...g, ...updates } : g)),
      }));
      addToast({ type: 'success', title: 'Foto Galeri Diperbarui' });
    },
    [addToast]
  );

  const deleteGalleryItem = useCallback(
    async (id: string) => {
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const { error } = await supabase.from('gallery_items').delete().eq('id', id);
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Menghapus Foto di Supabase',
            description: error.message,
          });
          return;
        }
      }
      setState((prev) => ({ ...prev, gallery: prev.gallery.filter((g) => g.id !== id) }));
    },
    [addToast]
  );

  const addTestimonial = useCallback(
    async (item: Omit<TestimonialItem, 'id'>): Promise<boolean> => {
      let id = `testi-${Date.now()}`;
      const supabase = getSupabaseClient();
      if (supabase) {
        const { data, error } = await supabase
          .from('testimonials')
          .insert({
            name: item.name,
            role: item.role || 'Penghuni SE KOST',
            quote: item.quote,
            sort_order: state.testimonials.length,
          })
          .select('id')
          .single();
        if (error) {
          const missingTable =
            error.message.includes('testimonials') &&
            (error.message.includes('does not exist') || error.message.includes('schema cache'));
          addToast({
            type: 'error',
            title: missingTable
              ? 'Tabel testimonials Belum Ada di Supabase'
              : 'Gagal Menyimpan Pengalaman ke Supabase',
            description: missingTable
              ? 'Jalankan SQL tabel public.testimonials dari file /supabase/schema.sql di Supabase SQL Editor terlebih dahulu.'
              : error.message,
          });
          return false;
        }
        if (data?.id) id = String(data.id);
      }
      setState((prev) => ({
        ...prev,
        testimonials: [{ ...item, id }, ...prev.testimonials],
      }));
      addToast({
        type: 'success',
        title: 'Pengalaman Penghuni Ditambahkan',
        description: `Cerita dari ${item.name} kini tampil di halaman Beranda.`,
      });
      return true;
    },
    [state.testimonials.length, addToast]
  );

  const updateTestimonial = useCallback(
    async (
      id: string,
      updates: Partial<Pick<TestimonialItem, 'name' | 'role' | 'quote'>>
    ): Promise<boolean> => {
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const dbUpdates: Record<string, string> = {};
        if (updates.name !== undefined) dbUpdates.name = updates.name;
        if (updates.role !== undefined) dbUpdates.role = updates.role;
        if (updates.quote !== undefined) dbUpdates.quote = updates.quote;
        const { error } = await supabase.from('testimonials').update(dbUpdates).eq('id', id);
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Memperbarui Pengalaman di Supabase',
            description: error.message,
          });
          return false;
        }
      }
      setState((prev) => ({
        ...prev,
        testimonials: prev.testimonials.map((t) => (t.id === id ? { ...t, ...updates } : t)),
      }));
      addToast({ type: 'success', title: 'Pengalaman Penghuni Diperbarui' });
      return true;
    },
    [addToast]
  );

  const deleteTestimonial = useCallback(
    async (id: string) => {
      const supabase = getSupabaseClient();
      if (supabase && isUuid(id)) {
        const { error } = await supabase.from('testimonials').delete().eq('id', id);
        if (error) {
          addToast({
            type: 'error',
            title: 'Gagal Menghapus Pengalaman di Supabase',
            description: error.message,
          });
          return;
        }
      }
      setState((prev) => ({
        ...prev,
        testimonials: prev.testimonials.filter((t) => t.id !== id),
      }));
      addToast({ type: 'info', title: 'Pengalaman Penghuni Dihapus' });
    },
    [addToast]
  );

  const updateSettings = useCallback(
    async (next: KosSettings) => {
      setState((prev) => ({ ...prev, settings: next }));

      const supabase = getSupabaseClient();
      if (supabase) {
        const corePayload = {
          id: 1,
          kos_name: next.kosName,
          tagline: next.tagline,
          address: next.address,
          telegram_username: next.telegramUsername,
          qris_merchant_name: next.qrisMerchantName,
          qris_image_url: next.qrisImageUrl,
          qris_expiry_hours: next.qrisExpiryHours,
          qris_active: next.qrisActive,
          updated_at: new Date().toISOString(),
        };
        const fullPayload = {
          ...corePayload,
          hero_image_url: next.heroImageUrl,
          hero_location_label: next.heroLocationLabel,
          strategic_highlights: next.strategicHighlights,
          map_lat: next.mapLat,
          map_lng: next.mapLng,
          google_maps_url: next.googleMapsUrl,
          map_access_left: next.mapAccessLeft,
          map_access_right: next.mapAccessRight,
        };
        const { error } = await supabase.from('kos_settings').upsert(fullPayload);
        if (error) {
          if (error.message.includes('column') || error.message.includes('schema cache')) {
            const { error: coreErr } = await supabase.from('kos_settings').upsert(corePayload);
            if (!coreErr) {
              addToast({
                type: 'warning',
                title: 'Tersimpan Sebagian (Kolom Baru Belum Ada di Supabase)',
                description:
                  'Pengaturan utama tersimpan. Jalankan SQL tambahan agar Foto Beranda & Lokasi Maps ikut tersinkron ke semua perangkat.',
              });
              return;
            }
          }
          addToast({
            type: 'warning',
            title: 'Tersimpan Lokal (Sinkronisasi Supabase Terkendala)',
            description: error.message,
          });
          return;
        }
      }

      addToast({
        type: 'success',
        title: 'Pengaturan Disimpan',
        description: 'Konfigurasi SE KOST, foto beranda, lokasi Maps, dan QRIS berhasil diperbarui.',
      });
    },
    [addToast]
  );

  return (
    <KoskuContext.Provider
      value={{
        mode,
        setMode,
        publicPage,
        navigatePublic,
        adminTab,
        setAdminTab,
        selectedRoomId,
        setSelectedRoomId,
        pendingBookingRoomId,
        setPendingBookingRoomId,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        activeQrisPaymentId,
        openQrisModal,
        closeQrisModal,
        supabaseConnected,
        currentUser: state.currentUser,
        rooms: state.rooms,
        bookings: state.bookings,
        payments: state.payments,
        bills: state.bills,
        residents: state.residents,
        facilities: state.facilities,
        gallery: state.gallery,
        testimonials: state.testimonials,
        settings: state.settings,
        customers: state.customers,
        toasts,
        addToast,
        dismissToast,
        loginWithEmail,
        registerCustomer,
        resendVerificationEmail,
        sendPasswordReset,
        quickDemoLogin,
        logout,
        updateProfile,
        startBookingFlow,
        createBookingAndPayment,
        reopenBookingQris,
        openBillQris,
        regenerateQrisForPayment,
        submitCustomerQrisConfirmation,
        completePaymentSuccess,
        markPaymentFailed,
        markPaymentExpired,
        hasUnsyncedRooms: supabaseConnected && state.rooms.some((r) => !isUuid(r.id)),
        syncRoomsToSupabase,
        saveRoom,
        updateRoomStatus,
        deleteRoom,
        approveBooking,
        rejectBooking,
        createMonthlyBill,
        addFacility,
        deleteFacility,
        addGalleryItem,
        updateGalleryItem,
        deleteGalleryItem,
        addTestimonial,
        updateTestimonial,
        deleteTestimonial,
        updateSettings,
      }}
    >
      {children}
    </KoskuContext.Provider>
  );
};

export const useKosku = (): KoskuContextValue => {
  const ctx = useContext(KoskuContext);
  if (!ctx) throw new Error('useKosku must be used inside KoskuProvider');
  return ctx;
};

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { formatDateID, formatRupiah, resolveAssetUrl } from '../../lib/supabaseClient';
import type { QrisScreenState } from '../../types/kosku';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  NumberStepper,
  SafeImage,
  StatusBadge,
  TelegramButton,
} from '../ui/GlassPrimitives';

export const BookingFormPage: React.FC = () => {
  const {
    rooms,
    selectedRoomId,
    currentUser,
    navigatePublic,
    createBookingAndPayment,
    openAuthModal,
  } = useKosku();

  const room =
    rooms.find((r) => r.id === selectedRoomId) ||
    rooms.find((r) => r.status === 'Tersedia') ||
    rooms[0];

  const getLocalDateIso = (offsetDays = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return new Intl.DateTimeFormat('en-CA').format(date);
  };
  const todayLocal = getLocalDateIso(0);
  const tomorrow = getLocalDateIso(1);
  const [checkInDate, setCheckInDate] = useState(tomorrow);
  const [durationMonths, setDurationMonths] = useState(1);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!room) {
    return (
      <div className="max-w-[960px] mx-auto px-4 pt-32 pb-20">
        <EmptyState
          title="Belum Ada Kamar Dipilih"
          description="Pilih salah satu kamar yang tersedia terlebih dahulu untuk melanjutkan pemesanan."
          actionLabel="Lihat Daftar Kamar"
          onAction={() => navigatePublic('kamar')}
        />
      </div>
    );
  }

  const rentSubtotal = room.pricePerMonth * durationMonths;
  const totalAmount = rentSubtotal + room.deposit;
  const isAvailable = room.status === 'Tersedia';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      openAuthModal('login', room.id);
      return;
    }
    setSubmitting(true);
    try {
      await createBookingAndPayment({
        roomId: room.id,
        checkInDate,
        durationMonths,
        notes,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <button
        type="button"
        onClick={() => navigatePublic('detail-kamar', room.id)}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#B8D0DE] hover:text-[#F0F5F7] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Detail Kamar</span>
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-[#F0F5F7] tracking-tight">
          Formulir Pemesanan Kamar
        </h1>
        <p className="text-sm text-[#B8D0DE] mt-1.5">
          Langkah 1 dari 2 · Lengkapi jadwal masuk dan durasi sewa sebelum melakukan pembayaran QRIS.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <GlassCard deep className="lg:col-span-7 p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-4 pb-5 border-b border-white/15">
            <div className="w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-white/20">
              <SafeImage
                src={room.photoUrl}
                alt={`Kamar ${room.roomNumber}`}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap mb-1">
                <span className="text-xs font-medium text-[#B8D0DE]">
                  Kamar {room.roomNumber} · Lantai {room.floor}
                </span>
                <StatusBadge status={room.status} />
              </div>
              <h2 className="text-xl font-semibold text-[#F0F5F7] truncate">{room.name}</h2>
              <p className="text-sm text-[#B8D0DE] tabular-nums">
                {formatRupiah(room.pricePerMonth)} / bulan
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-2">
                Tanggal Mulai Masuk
              </label>
              <input
                type="date"
                required
                min={todayLocal}
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full glass-input px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-2">
                Durasi Sewa
              </label>
              <div>
                <NumberStepper
                  value={durationMonths}
                  min={1}
                  max={24}
                  unitLabel="Bulan"
                  onChange={setDurationMonths}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-2">
              Catatan Tambahan untuk Admin (Opsional)
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Perkiraan tiba pukul 14.00 WIB, membawa 1 unit motor."
              className="w-full glass-input px-4 py-3 text-sm resize-none"
            />
          </div>

          <div className="rounded-2xl bg-white/8 border border-white/15 p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#6FCF97] shrink-0 mt-0.5" />
            <p className="text-xs text-[#B8D0DE] leading-relaxed">
              Setelah menekan <strong className="text-[#F0F5F7]">Pesan dan Bayar</strong>, kamar otomatis ditahan khusus untuk Anda selama batas waktu pembayaran QRIS sehingga tidak dapat dipesan orang lain.
            </p>
          </div>
        </GlassCard>

        {/* Cost Summary */}
        <GlassCard deep className="lg:col-span-5 p-6 sm:p-7 space-y-5">
          <h2 className="text-lg font-semibold text-[#F0F5F7]">Ringkasan Biaya</h2>

          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between text-[#B8D0DE]">
              <span>
                Sewa Kamar ({durationMonths} bulan × {formatRupiah(room.pricePerMonth)})
              </span>
              <span className="font-medium text-[#F0F5F7] tabular-nums">
                {formatRupiah(rentSubtotal)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#B8D0DE]">
              <span>Deposit Keamanan (Dikembalikan saat keluar)</span>
              <span className="font-medium text-[#F0F5F7] tabular-nums">
                {formatRupiah(room.deposit)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#B8D0DE]">
              <span>Tanggal Masuk</span>
              <span className="font-medium text-[#F0F5F7]">{formatDateID(checkInDate)}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-white/15 flex items-baseline justify-between">
            <span className="text-sm font-medium text-[#B8D0DE]">Total Pembayaran</span>
            <span className="text-2xl font-semibold text-[#F0F5F7] tabular-nums">
              {formatRupiah(totalAmount)}
            </span>
          </div>

          <GlassButton
            type="submit"
            variant="primary"
            size="lg"
            disabled={!isAvailable || submitting}
            className="w-full"
          >
            <QrCode className="w-4 h-4" />
            <span>
              {submitting
                ? 'Menyiapkan Kode QRIS...'
                : isAvailable
                  ? 'Pesan dan Bayar'
                  : `Kamar ${room.status}`}
            </span>
          </GlassButton>
        </GlassCard>
      </form>
    </div>
  );
};

export const QrisPaymentModal: React.FC = () => {
  const {
    activeQrisPaymentId,
    closeQrisModal,
    payments,
    settings,
    addToast,
    submitCustomerQrisConfirmation,
    markPaymentExpired,
    markPaymentFailed,
    regenerateQrisForPayment,
    navigatePublic,
    supabaseConnected,
  } = useKosku();

  const payment = payments.find((p) => p.id === activeQrisPaymentId);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [screenState, setScreenState] = useState<QrisScreenState>('waiting');
  const [checking, setChecking] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(86399);

  // Sync screen state when opening modal or changing payment
  useEffect(() => {
    if (!payment) return;
    if (payment.status === 'Lunas') {
      setScreenState('success');
    } else if (payment.status === 'Kedaluwarsa') {
      setScreenState('expired');
      setRemainingSeconds(0);
    } else if (payment.status === 'Gagal') {
      setScreenState('failed');
    } else if (payment.customerConfirmedAt) {
      setScreenState('submitted');
    } else {
      setScreenState('waiting');
      const diff = Math.max(0, Math.floor((new Date(payment.expiresAt).getTime() - Date.now()) / 1000));
      setRemainingSeconds(diff);
    }
  }, [payment]);

  // Live countdown timer
  useEffect(() => {
    if (!payment || screenState !== 'waiting') return;
    const timer = setInterval(() => {
      const diff = Math.max(0, Math.floor((new Date(payment.expiresAt).getTime() - Date.now()) / 1000));
      setRemainingSeconds(diff);
      if (diff <= 0) {
        setScreenState('expired');
        markPaymentExpired(payment.id);
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [payment, screenState, markPaymentExpired]);

  // Generate real QRIS matrix image
  useEffect(() => {
    if (!payment) return;
    if (settings.qrisImageUrl) {
      setQrDataUrl(resolveAssetUrl(settings.qrisImageUrl));
      return;
    }
    QRCode.toDataURL(payment.qrisPayload, {
      width: 340,
      margin: 2,
      color: {
        dark: '#101820',
        light: '#FFFFFF',
      },
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => setQrDataUrl(''));
  }, [payment, settings.qrisImageUrl]);

  if (!activeQrisPaymentId || !payment) return null;

  const hrs = String(Math.floor(remainingSeconds / 3600)).padStart(2, '0');
  const mins = String(Math.floor((remainingSeconds % 3600) / 60)).padStart(2, '0');
  const secs = String(remainingSeconds % 60).padStart(2, '0');

  const handleCopyNominal = async () => {
    try {
      await navigator.clipboard.writeText(String(payment.amount));
      addToast({
        type: 'success',
        title: 'Nominal Disalin',
        description: `${formatRupiah(payment.amount)} berhasil disalin ke papan klip.`,
      });
    } catch {
      addToast({ type: 'info', title: 'Nominal', description: formatRupiah(payment.amount) });
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    const isJpg = qrDataUrl.toLowerCase().endsWith('.jpg') || qrDataUrl.toLowerCase().endsWith('.jpeg');
    const ext = isJpg ? 'jpg' : 'png';
    const link = document.createElement('a');
    link.download = `QRIS-${payment.orderCode}.${ext}`;
    link.href = qrDataUrl;
    link.click();
    addToast({ type: 'success', title: 'Kode QR Diunduh', description: `QRIS-${payment.orderCode}.${ext}` });
  };

  const handleConfirmPaid = async () => {
    setChecking(true);
    try {
      const ok = await submitCustomerQrisConfirmation(payment.id);
      if (ok) {
        setScreenState('submitted');
      }
    } finally {
      setChecking(false);
    }
  };

  const handlePayLater = () => {
    closeQrisModal();
    navigatePublic('pesanan-saya');
    addToast({
      type: 'info',
      title: 'Kamar Masih Ditahan',
      description: 'Anda dapat melanjutkan pembayaran QRIS kapan saja dari halaman Pesanan Saya sebelum batas waktu habis.',
    });
  };

  const handleCreateNewQr = () => {
    const next = regenerateQrisForPayment(payment.id);
    if (next) {
      setScreenState('waiting');
      addToast({
        type: 'success',
        title: 'QRIS Baru Dibuat',
        description: 'Batas waktu pembayaran diperbarui.',
      });
    }
  };

  const ewallets = ['GoPay', 'OVO', 'DANA', 'ShopeePay', 'LinkAja', 'm-banking'];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#101820]/80 backdrop-blur-md flex items-center justify-center p-4">
      <GlassCard deep className="w-full max-w-[540px] p-6 sm:p-8 relative my-6">
        <button
          type="button"
          onClick={closeQrisModal}
          aria-label="Tutup modal pembayaran"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#B8D0DE] hover:text-[#F0F5F7] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Branding */}
        <div className="flex items-center justify-between pr-10 mb-5">
          <div>
            <p className="text-xs font-medium text-[#B8D0DE]">{settings.kosName} × QRIS Nasional</p>
            <h2 className="text-xl sm:text-2xl font-semibold text-[#F0F5F7]">
              Scan untuk Membayar
            </h2>
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-white text-[#101820] text-xs font-bold tracking-wider shrink-0">
            QRIS
          </div>
        </div>

        {/* SCREEN STATE: SUBMITTED (MENUNGGU VERIFIKASI ADMIN) */}
        {screenState === 'submitted' && (
          <div className="py-5 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-[#F2C94C]/20 border border-[#F2C94C]/50 flex items-center justify-center mx-auto text-[#F2C94C]">
              <Clock className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-[#F0F5F7]">
                Konfirmasi Pembayaran Terkirim
              </h3>
              <p className="text-sm text-[#B8D0DE] mt-1.5 leading-relaxed">
                Terima kasih! Admin sedang memverifikasi mutasi QRIS Anda. Kirimkan bukti transfer via Telegram jika ingin verifikasi lebih cepat.
              </p>
            </div>

            <div className="rounded-2xl bg-white/8 border border-white/15 p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Kode Pesanan</span>
                <span className="font-semibold text-[#F0F5F7] tabular-nums">{payment.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Kamar</span>
                <span className="font-medium text-[#F0F5F7]">
                  Kamar {payment.roomNumber} · Lantai {payment.floor}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Nominal Transfer</span>
                <span className="font-semibold text-[#F2C94C] tabular-nums">
                  {formatRupiah(payment.amount)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <TelegramButton
                username={settings.telegramUsername}
                label="Kirim Bukti Transfer ke Telegram"
                size="lg"
                className="w-full"
                prefillText={`Halo Admin ${settings.kosName}, saya sudah membayar QRIS untuk ${payment.orderCode} (Kamar ${payment.roomNumber}) sebesar ${formatRupiah(payment.amount)}. Berikut bukti transfernya:`}
              />
              <GlassButton
                variant="glass"
                size="lg"
                className="w-full"
                onClick={() => {
                  closeQrisModal();
                  navigatePublic('pesanan-saya');
                }}
              >
                Lihat Pesanan Saya
              </GlassButton>
            </div>
          </div>
        )}

        {/* SCREEN STATE: SUCCESS */}
        {screenState === 'success' && (
          <div className="py-6 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-[#6FCF97]/20 border border-[#6FCF97]/50 flex items-center justify-center mx-auto text-[#6FCF97]">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-[#F0F5F7]">Pembayaran Lunas!</h3>
              <p className="text-sm text-[#B8D0DE] mt-1.5">
                Pembayaran QRIS Anda telah diverifikasi oleh Admin dan kamar resmi diamankan untuk Anda.
              </p>
            </div>

            <div className="rounded-2xl bg-white/8 border border-white/15 p-4 text-left space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Kode Pesanan</span>
                <span className="font-semibold text-[#F0F5F7] tabular-nums">{payment.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Kamar</span>
                <span className="font-medium text-[#F0F5F7]">
                  Kamar {payment.roomNumber} · Lantai {payment.floor}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Total Dibayar</span>
                <span className="font-semibold text-[#6FCF97] tabular-nums">
                  {formatRupiah(payment.amount)}
                </span>
              </div>
            </div>

            <GlassButton
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => {
                closeQrisModal();
                navigatePublic('pesanan-saya');
              }}
            >
              Lihat Pesanan Saya
            </GlassButton>
          </div>
        )}

        {/* SCREEN STATE: FAILED */}
        {screenState === 'failed' && (
          <div className="py-6 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-[#EB7A7A]/20 border border-[#EB7A7A]/50 flex items-center justify-center mx-auto text-[#EB7A7A]">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-[#F0F5F7]">Pembayaran Gagal Diverifikasi</h3>
              <p className="text-sm text-[#EB7A7A] mt-1.5">
                Terjadi kendala saat memeriksa transaksi QRIS Anda. Silakan coba kembali atau periksa saldo e-wallet Anda.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <GlassButton
                variant="primary"
                size="lg"
                className="flex-1"
                onClick={() => setScreenState('waiting')}
              >
                <RefreshCw className="w-4 h-4" />
                <span>Coba Lagi</span>
              </GlassButton>
              <GlassButton variant="glass" size="lg" onClick={handlePayLater}>
                Kembali ke Pesanan
              </GlassButton>
            </div>
          </div>
        )}

        {/* SCREEN STATE: WAITING OR EXPIRED */}
        {(screenState === 'waiting' || screenState === 'expired') && (
          <div className="space-y-5">
            {/* Order & Nominal Banner */}
            <div className="rounded-2xl bg-white/8 border border-white/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#B8D0DE] tabular-nums">
                  {payment.orderCode} · Kamar {payment.roomNumber} ({payment.roomName}) · Lantai {payment.floor}
                </p>
                <p className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] tabular-nums mt-1">
                  {formatRupiah(payment.amount)}
                </p>
              </div>
              <StatusBadge
                status={screenState === 'expired' ? 'Kedaluwarsa' : 'Menunggu Pembayaran'}
                pulse={screenState === 'waiting'}
              />
            </div>

            {/* QR Box */}
            <div className="flex flex-col items-center">
              <div className="relative bg-white p-3 rounded-[22px] shadow-xl">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`Kode QRIS ${settings.qrisMerchantName}`}
                    className={`w-64 sm:w-72 max-h-[380px] object-contain rounded-xl transition-all ${
                      screenState === 'expired' ? 'blur-md opacity-40' : ''
                    }`}
                  />
                ) : (
                  <div className="w-64 h-64 flex items-center justify-center text-[#101820] text-xs">
                    Memuat QRIS...
                  </div>
                )}

                {screenState === 'expired' && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#101820]/65 rounded-[22px] p-4 text-center">
                    <Clock className="w-8 h-8 text-[#EB7A7A] mb-2" />
                    <p className="text-sm font-semibold text-[#F0F5F7]">Waktu pembayaran habis</p>
                    <p className="text-xs text-[#B8D0DE] mt-1">
                      Buat kode QR baru untuk melanjutkan pembayaran.
                    </p>
                  </div>
                )}
              </div>

              <p className="text-xs text-[#B8D0DE] mt-3 font-medium text-center">
                Merchant: {settings.qrisMerchantName}
                {!settings.qrisImageUrl && (
                  <span className="block text-[11px] text-[#F2C94C] mt-0.5">
                    Pratinjau QRIS — Admin dapat mengunggah gambar QRIS resmi di Panel Admin → Pengaturan.
                  </span>
                )}
              </p>

              {/* Countdown Timer */}
              {screenState === 'waiting' && (
                <div className="mt-3 text-center">
                  <p className="text-lg font-semibold font-mono tabular-nums text-[#F2C94C]">
                    {hrs}:{mins}:{secs}
                  </p>
                  <p className="text-xs text-[#B8D0DE] mt-0.5">
                    Kamar ditahan untuk kamu selama waktu ini.
                  </p>
                </div>
              )}
            </div>

            {/* Action Helpers: Unduh QR & Salin Nominal */}
            {screenState === 'waiting' ? (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <GlassButton variant="glass" size="sm" onClick={handleDownloadQr}>
                    <Download className="w-4 h-4" />
                    <span>Unduh QR</span>
                  </GlassButton>
                  <GlassButton variant="glass" size="sm" onClick={handleCopyNominal}>
                    <Copy className="w-4 h-4" />
                    <span>Salin Nominal</span>
                  </GlassButton>
                </div>

                {/* 3-Step Guide */}
                <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
                  <div className="rounded-2xl bg-white/6 border border-white/15 p-3">
                    <Smartphone className="w-4 h-4 text-[#B8D0DE] mx-auto mb-1.5" />
                    <p className="text-[11px] font-medium text-[#F0F5F7]">
                      1. Buka e-wallet atau m-banking
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/6 border border-white/15 p-3">
                    <QrCode className="w-4 h-4 text-[#B8D0DE] mx-auto mb-1.5" />
                    <p className="text-[11px] font-medium text-[#F0F5F7]">
                      2. Scan QR & masukkan nominal pas
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/6 border border-white/15 p-3">
                    <Sparkles className="w-4 h-4 text-[#6FCF97] mx-auto mb-1.5" />
                    <p className="text-[11px] font-medium text-[#F0F5F7]">
                      3. Klik Saya Sudah Bayar
                    </p>
                  </div>
                </div>

                {/* Supported E-Wallets */}
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] text-[#B8D0DE] pt-1">
                  <span>Didukung:</span>
                  {ewallets.map((ew, i) => (
                    <span key={ew} className="font-semibold text-[#F0F5F7]/90">
                      {ew}
                      {i < ewallets.length - 1 ? ' ·' : ''}
                    </span>
                  ))}
                </div>

                {/* Primary CTAs */}
                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <GlassButton
                    variant="primary"
                    size="lg"
                    disabled={checking}
                    onClick={handleConfirmPaid}
                    className="flex-1"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{checking ? 'Mengirim Konfirmasi...' : 'Saya Sudah Bayar'}</span>
                  </GlassButton>
                  <GlassButton variant="glass" size="lg" onClick={handlePayLater}>
                    Bayar Nanti
                  </GlassButton>
                </div>

                {!supabaseConnected && (
                  <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B8D0DE]">
                    <span>Simulasi uji layar QRIS:</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setScreenState('expired');
                          markPaymentExpired(payment.id);
                        }}
                        className="underline hover:text-[#F2C94C] cursor-pointer"
                      >
                        Kedaluwarsa
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setScreenState('failed');
                          markPaymentFailed(payment.id);
                        }}
                        className="underline hover:text-[#EB7A7A] cursor-pointer"
                      >
                        Gagal
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <GlassButton
                  variant="primary"
                  size="lg"
                  className="flex-1"
                  onClick={handleCreateNewQr}
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Buat QR Baru</span>
                </GlassButton>
                <GlassButton variant="glass" size="lg" onClick={closeQrisModal}>
                  Tutup
                </GlassButton>
              </div>
            )}
          </div>
        )}
      </GlassCard>
    </div>
  );
};

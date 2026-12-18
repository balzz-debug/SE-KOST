import React, { useEffect, useState } from 'react';
import { CreditCard, Download, QrCode, Save, User } from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import {
  downloadReceiptCanvas,
  formatDateID,
  formatDateTimeID,
  formatRupiah,
} from '../../lib/supabaseClient';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  Pagination,
  StatusBadge,
} from '../ui/GlassPrimitives';

export const CustomerOrdersPage: React.FC = () => {
  const { currentUser, bookings, reopenBookingQris, navigatePublic, openAuthModal } = useKosku();

  if (!currentUser) {
    return (
      <div className="max-w-[960px] mx-auto px-4 pt-32 pb-20">
        <EmptyState
          title="Masuk untuk Melihat Pesanan Saya"
          description="Riwayat pemesanan kamar dan status penahanan QRIS tersedia setelah Anda masuk ke akun."
          actionLabel="Masuk Sekarang"
          onAction={() => openAuthModal('login')}
        />
      </div>
    );
  }

  const myBookings = bookings.filter((b) => b.userId === currentUser.id);

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-semibold text-[#F0F5F7]">Pesanan Saya</h1>
          <p className="text-sm text-[#B8D0DE] mt-1">
            Pantau status persetujuan admin dan selesaikan pembayaran QRIS pesanan Anda.
          </p>
        </div>
        <GlassButton variant="primary" size="sm" onClick={() => navigatePublic('kamar')}>
          Pesan Kamar Lain
        </GlassButton>
      </div>

      {myBookings.length === 0 ? (
        <EmptyState
          title="Belum Ada Pesanan Kamar"
          description="Anda belum membuat pemesanan kamar di SE KOST. Pilih kamar yang tersedia untuk memulai."
          actionLabel="Lihat Daftar Kamar"
          onAction={() => navigatePublic('kamar')}
        />
      ) : (
        <div className="space-y-4">
          {myBookings.map((b) => {
            const needsPayment =
              b.paymentStatus === 'Belum Bayar' && b.bookingStatus === 'Menunggu Pembayaran';
            const awaitingVerification =
              b.paymentStatus === 'Belum Bayar' && b.bookingStatus === 'Menunggu Persetujuan';
            return (
              <GlassCard key={b.id} deep className="p-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xs font-mono font-semibold text-[#B8D0DE] tabular-nums">
                        {b.bookingCode}
                      </span>
                      <StatusBadge
                        status={b.bookingStatus}
                        pulse={b.bookingStatus === 'Menunggu Pembayaran'}
                      />
                      <StatusBadge status={b.paymentStatus} />
                    </div>
                    <h2 className="text-lg font-semibold text-[#F0F5F7]">
                      Kamar {b.roomNumber} · {b.roomName} (Lantai {b.floor})
                    </h2>
                    <p className="text-xs text-[#B8D0DE]">
                      Masuk {formatDateID(b.checkInDate)} · Durasi {b.durationMonths} bulan · Metode {b.paymentMethod}
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 lg:text-right">
                    <div>
                      <p className="text-xs text-[#B8D0DE]">Total Tagihan</p>
                      <p className="text-xl font-semibold text-[#F0F5F7] tabular-nums">
                        {formatRupiah(b.totalAmount)}
                      </p>
                    </div>
                    {(needsPayment || awaitingVerification) && (
                      <GlassButton
                        variant={needsPayment ? 'primary' : 'glass'}
                        size="md"
                        onClick={() => reopenBookingQris(b.id)}
                      >
                        <QrCode className="w-4 h-4" />
                        <span>{needsPayment ? 'Bayar dengan QRIS' : 'Lihat Status / Kirim Bukti'}</span>
                      </GlassButton>
                    )}
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const CustomerBillsPage: React.FC = () => {
  const { currentUser, bills, openBillQris, openAuthModal, navigatePublic } = useKosku();

  if (!currentUser) {
    return (
      <div className="max-w-[960px] mx-auto px-4 pt-32 pb-20">
        <EmptyState
          title="Masuk untuk Melihat Tagihan"
          description="Tagihan sewa bulanan aktif dapat dibayar langsung lewat QRIS setelah masuk."
          actionLabel="Masuk Sekarang"
          onAction={() => openAuthModal('login')}
        />
      </div>
    );
  }

  const myBills = bills.filter((bill) => bill.userId === currentUser.id);
  const activeBills = myBills.filter((b) => b.status !== 'Lunas');

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-[#F0F5F7]">Pembayaran Tagihan Aktif</h1>
        <p className="text-sm text-[#B8D0DE] mt-1">
          Daftar tagihan sewa bulanan berjalan yang dapat dibayar menggunakan QRIS.
        </p>
      </div>

      {activeBills.length === 0 ? (
        <EmptyState
          title="Tidak Ada Tagihan Aktif"
          description="Seluruh tagihan sewa bulanan Anda sudah lunas atau belum ada kontrak berjalan."
          actionLabel="Lihat Riwayat Pembayaran"
          onAction={() => navigatePublic('riwayat-pembayaran')}
        />
      ) : (
        <div className="space-y-4">
          {activeBills.map((bill) => (
            <GlassCard key={bill.id} deep className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-xs font-mono text-[#B8D0DE] tabular-nums">
                    {bill.billCode}
                  </span>
                  <StatusBadge status={bill.status} pulse />
                </div>
                <h2 className="text-lg font-semibold text-[#F0F5F7]">{bill.periodLabel}</h2>
                <p className="text-xs text-[#B8D0DE]">
                  Kamar {bill.roomNumber} · {bill.roomName} · Jatuh tempo {formatDateID(bill.dueDate)}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div className="sm:text-right">
                  <p className="text-xs text-[#B8D0DE]">Nominal Tagihan</p>
                  <p className="text-xl font-semibold text-[#F0F5F7] tabular-nums">
                    {formatRupiah(bill.amount)}
                  </p>
                </div>
                <GlassButton variant="primary" size="md" onClick={() => openBillQris(bill.id)}>
                  <CreditCard className="w-4 h-4" />
                  <span>Bayar dengan QRIS</span>
                </GlassButton>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

export const CustomerPaymentHistoryPage: React.FC = () => {
  const { currentUser, payments, settings, openAuthModal, navigatePublic } = useKosku();
  const [page, setPage] = useState(1);
  const pageSize = 6;

  if (!currentUser) {
    return (
      <div className="max-w-[960px] mx-auto px-4 pt-32 pb-20">
        <EmptyState
          title="Masuk untuk Melihat Riwayat Pembayaran"
          description="Unduh bukti pembayaran resmi QRIS Anda setelah masuk ke akun."
          actionLabel="Masuk Sekarang"
          onAction={() => openAuthModal('login')}
        />
      </div>
    );
  }

  const myPayments = payments.filter((p) => p.userId === currentUser.id);
  const totalPages = Math.max(1, Math.ceil(myPayments.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = myPayments.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="max-w-[1040px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-[#F0F5F7]">Riwayat Pembayaran</h1>
        <p className="text-sm text-[#B8D0DE] mt-1">
          Catatan lengkap seluruh transaksi QRIS beserta bukti pembayaran yang dapat diunduh.
        </p>
      </div>

      {myPayments.length === 0 ? (
        <EmptyState
          title="Belum Ada Riwayat Transaksi"
          description="Transaksi QRIS Anda akan muncul di sini setelah Anda melakukan pemesanan kamar."
          actionLabel="Lihat Kamar"
          onAction={() => navigatePublic('kamar')}
        />
      ) : (
        <GlassCard deep className="p-5 sm:p-6 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                  <th className="py-3 px-3 font-medium">Tanggal</th>
                  <th className="py-3 px-3 font-medium">Kode Pesanan</th>
                  <th className="py-3 px-3 font-medium">Nominal</th>
                  <th className="py-3 px-3 font-medium">Metode</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-right">Bukti</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((tx) => {
                  const statusLabel =
                    tx.status === 'Lunas'
                      ? 'Berhasil'
                      : tx.status === 'Kedaluwarsa'
                        ? 'Kedaluwarsa'
                        : tx.status === 'Gagal'
                          ? 'Gagal'
                          : 'Belum Bayar';
                  return (
                    <tr
                      key={tx.id}
                      className="border-b border-white/10 hover:bg-white/6 transition-colors"
                    >
                      <td className="py-3.5 px-3 text-xs text-[#B8D0DE] whitespace-nowrap">
                        {formatDateTimeID(tx.paidAt || tx.createdAt)}
                      </td>
                      <td className="py-3.5 px-3 font-mono text-xs font-semibold text-[#F0F5F7] tabular-nums whitespace-nowrap">
                        {tx.orderCode}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-[#F0F5F7] tabular-nums whitespace-nowrap">
                        {formatRupiah(tx.amount)}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#B8D0DE] whitespace-nowrap">
                        {tx.method}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={statusLabel} />
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <GlassButton
                          variant="glass"
                          size="sm"
                          disabled={tx.status !== 'Lunas'}
                          onClick={() => downloadReceiptCanvas(tx, settings.kosName)}
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Unduh Bukti</span>
                        </GlassButton>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={myPayments.length}
            onPageChange={setPage}
          />
        </GlassCard>
      )}
    </div>
  );
};

export const CustomerProfilePage: React.FC = () => {
  const { currentUser, updateProfile, openAuthModal } = useKosku();
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [emergencyContact, setEmergencyContact] = useState(currentUser?.emergencyContact || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(currentUser?.fullName || '');
    setPhone(currentUser?.phone || '');
    setEmergencyContact(currentUser?.emergencyContact || '');
  }, [currentUser]);

  if (!currentUser) {
    return (
      <div className="max-w-[960px] mx-auto px-4 pt-32 pb-20">
        <EmptyState
          title="Masuk untuk Mengelola Profil"
          description="Data kontak dan informasi darurat digunakan untuk keperluan administrasi penghuni."
          actionLabel="Masuk Sekarang"
          onAction={() => openAuthModal('login')}
        />
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({ fullName, phone, emergencyContact });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-[720px] mx-auto px-4 sm:px-6 pt-32 pb-20">
      <div className="mb-8 flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-[#7394AC] text-[#101820] text-lg font-semibold flex items-center justify-center">
          {currentUser.avatarInitials}
        </div>
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7]">Profil Akun</h1>
          <p className="text-sm text-[#B8D0DE]">{currentUser.email}</p>
        </div>
      </div>

      <GlassCard deep className="p-6 sm:p-8">
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Nama Lengkap</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full glass-input px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Nomor WhatsApp</label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full glass-input px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Kontak Darurat</label>
            <input
              type="text"
              value={emergencyContact}
              onChange={(e) => setEmergencyContact(e.target.value)}
              placeholder="Nama & nomor keluarga terdekat"
              className="w-full glass-input px-4 py-3 text-sm"
            />
          </div>

          <div className="pt-2 flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 text-xs text-[#B8D0DE]">
              <User className="w-3.5 h-3.5" />
              <span>Peran: {currentUser.role === 'admin' ? 'Admin SE KOST' : 'Penghuni / Pelanggan'}</span>
            </span>
            <GlassButton type="submit" variant="primary" size="md" disabled={saving}>
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Profil'}</span>
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
};

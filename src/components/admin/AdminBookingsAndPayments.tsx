import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Eye, Plus, QrCode, X, XCircle } from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { formatDateID, formatDateTimeID, formatRupiah } from '../../lib/supabaseClient';
import type { Booking, PaymentTransaction } from '../../types/kosku';
import {
  ConfirmModal,
  EmptyState,
  GlassButton,
  GlassCard,
  Pagination,
  StatusBadge,
} from '../ui/GlassPrimitives';

export const AdminBookingsView: React.FC = () => {
  const { bookings, approveBooking, rejectBooking } = useKosku();
  const [page, setPage] = useState(1);
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null);
  const pageSize = 7;

  const totalPages = Math.max(1, Math.ceil(bookings.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = bookings.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-[#B8D0DE]">
          Kamar otomatis ditahan saat pesanan dibuat, dilepas bila kedaluwarsa, dan menjadi Terisi otomatis saat QRIS Lunas.
        </p>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          title="Belum Ada Pemesanan"
          description="Pesanan kamar yang dibuat calon penghuni akan muncul di tabel ini."
        />
      ) : (
        <GlassCard deep className="p-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                  <th className="py-3 px-3 font-medium">Kode Pesanan</th>
                  <th className="py-3 px-3 font-medium">Pemesan</th>
                  <th className="py-3 px-3 font-medium">Kamar</th>
                  <th className="py-3 px-3 font-medium">Nominal</th>
                  <th className="py-3 px-3 font-medium">Status Pembayaran</th>
                  <th className="py-3 px-3 font-medium">Metode</th>
                  <th className="py-3 px-3 font-medium">Status Pesanan</th>
                  <th className="py-3 px-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((b) => {
                  const canDecide =
                    b.bookingStatus === 'Menunggu Persetujuan' ||
                    b.bookingStatus === 'Menunggu Pembayaran';
                  return (
                    <tr key={b.id} className="border-b border-white/10 hover:bg-white/6">
                      <td className="py-3.5 px-3 font-mono text-xs font-semibold text-[#F0F5F7] tabular-nums whitespace-nowrap">
                        {b.bookingCode}
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#F0F5F7] whitespace-nowrap">
                        <p className="font-medium">{b.userName}</p>
                        <p className="text-[#B8D0DE]">{b.userPhone}</p>
                      </td>
                      <td className="py-3.5 px-3 text-xs text-[#F0F5F7] whitespace-nowrap">
                        Kamar {b.roomNumber} · Lt {b.floor}
                      </td>
                      <td className="py-3.5 px-3 font-semibold text-[#F0F5F7] tabular-nums whitespace-nowrap">
                        {formatRupiah(b.totalAmount)}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={b.paymentStatus} />
                      </td>
                      <td className="py-3.5 px-3 text-xs font-medium text-[#B8D0DE] whitespace-nowrap">
                        {b.paymentMethod}
                      </td>
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <StatusBadge status={b.bookingStatus} />
                      </td>
                      <td className="py-3.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <GlassButton
                            variant="glass"
                            size="sm"
                            onClick={() => setDetailBooking(b)}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail</span>
                          </GlassButton>
                          {canDecide && (
                            <>
                              <GlassButton
                                variant="primary"
                                size="sm"
                                onClick={() => approveBooking(b.id)}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Setujui</span>
                              </GlassButton>
                              <GlassButton
                                variant="danger"
                                size="sm"
                                onClick={() => rejectBooking(b.id)}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                <span>Tolak</span>
                              </GlassButton>
                            </>
                          )}
                        </div>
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
            totalItems={bookings.length}
            onPageChange={setPage}
          />
        </GlassCard>
      )}

      {detailBooking && (
        <div className="fixed inset-0 z-50 bg-[#101820]/75 backdrop-blur-md flex items-center justify-center p-4">
          <GlassCard deep className="w-full max-w-lg p-6 relative">
            <button
              type="button"
              onClick={() => setDetailBooking(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#B8D0DE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="text-lg font-semibold text-[#F0F5F7] mb-4">
              Detail Pesanan {detailBooking.bookingCode}
            </h3>
            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Pemesan</span>
                <span className="text-[#F0F5F7] font-medium">
                  {detailBooking.userName} ({detailBooking.userPhone})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Unit Kamar</span>
                <span className="text-[#F0F5F7]">
                  Kamar {detailBooking.roomNumber} · {detailBooking.roomName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Tanggal Masuk</span>
                <span className="text-[#F0F5F7]">{formatDateID(detailBooking.checkInDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Durasi Sewa</span>
                <span className="text-[#F0F5F7]">{detailBooking.durationMonths} Bulan</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Metode & Pembayaran</span>
                <span className="text-[#F0F5F7]">
                  {detailBooking.paymentMethod} · {detailBooking.paymentStatus}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#B8D0DE]">Total</span>
                <span className="text-[#F0F5F7] font-semibold tabular-nums">
                  {formatRupiah(detailBooking.totalAmount)}
                </span>
              </div>
              {detailBooking.notes && (
                <div className="pt-2 border-t border-white/15">
                  <p className="text-xs text-[#B8D0DE]">Catatan:</p>
                  <p className="text-sm text-[#F0F5F7] mt-0.5">{detailBooking.notes}</p>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export const AdminPaymentsView: React.FC = () => {
  const { payments, completePaymentSuccess } = useKosku();
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [page, setPage] = useState(1);
  const [manualConfirmTarget, setManualConfirmTarget] = useState<PaymentTransaction | null>(null);
  const pageSize = 7;

  const filtered = useMemo(() => {
    return payments.filter((tx) => {
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (dateFilter) {
        const txDate = (tx.paidAt || tx.createdAt).slice(0, 10);
        if (txDate !== dateFilter) return false;
      }
      return true;
    });
  }, [payments, statusFilter, dateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <GlassCard deep className="p-4 flex flex-wrap items-end gap-4">
        <div className="min-w-[180px]">
          <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Status Transaksi</label>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="w-full glass-input px-3.5 py-2 text-sm"
          >
            <option value="all" className="bg-[#101820]">Semua Status</option>
            <option value="Belum Bayar" className="bg-[#101820]">Belum Bayar</option>
            <option value="Lunas" className="bg-[#101820]">Lunas</option>
            <option value="Kedaluwarsa" className="bg-[#101820]">Kedaluwarsa</option>
            <option value="Gagal" className="bg-[#101820]">Gagal</option>
          </select>
        </div>

        <div className="min-w-[180px]">
          <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Tanggal Transaksi</label>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
            className="w-full glass-input px-3.5 py-2 text-sm"
          />
        </div>

        {(statusFilter !== 'all' || dateFilter) && (
          <GlassButton
            variant="glass"
            size="sm"
            onClick={() => {
              setStatusFilter('all');
              setDateFilter('');
            }}
          >
            Reset Filter
          </GlassButton>
        )}
      </GlassCard>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak Ada Transaksi QRIS"
          description="Belum ada transaksi QRIS yang cocok dengan filter status atau tanggal."
        />
      ) : (
        <GlassCard deep className="p-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                  <th className="py-3 px-3 font-medium">Kode Transaksi</th>
                  <th className="py-3 px-3 font-medium">Pemesan</th>
                  <th className="py-3 px-3 font-medium">Kamar</th>
                  <th className="py-3 px-3 font-medium">Nominal</th>
                  <th className="py-3 px-3 font-medium">Waktu</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((tx) => (
                  <tr key={tx.id} className="border-b border-white/10 hover:bg-white/6">
                    <td className="py-3.5 px-3 font-mono text-xs text-[#F0F5F7] tabular-nums whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <QrCode className="w-3.5 h-3.5 text-[#B8D0DE]" />
                        <span>{tx.paymentCode}</span>
                      </div>
                      <span className="text-[11px] text-[#B8D0DE]">{tx.orderCode}</span>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#F0F5F7] whitespace-nowrap">
                      {tx.userName}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE] whitespace-nowrap">
                      Kamar {tx.roomNumber} · Lt {tx.floor}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#F0F5F7] tabular-nums whitespace-nowrap">
                      {formatRupiah(tx.amount)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE] whitespace-nowrap">
                      {formatDateTimeID(tx.paidAt || tx.createdAt)}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <StatusBadge status={tx.status} />
                      {tx.customerConfirmedAt && tx.status === 'Belum Bayar' && (
                        <p className="text-[11px] text-[#F2C94C] mt-1">
                          Pemesan konfirmasi sudah bayar
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-right whitespace-nowrap">
                      {tx.status !== 'Lunas' ? (
                        <GlassButton
                          variant="primary"
                          size="sm"
                          onClick={() => setManualConfirmTarget(tx)}
                        >
                          Tandai Lunas Manual
                        </GlassButton>
                      ) : (
                        <span className="text-xs text-[#6FCF97]">
                          {tx.verifiedBy === 'admin_manual' ? 'Manual Admin' : 'QRIS Otomatis'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </GlassCard>
      )}

      <ConfirmModal
        open={Boolean(manualConfirmTarget)}
        title="Tandai Transaksi Lunas Manual?"
        description={`Pastikan mutasi masuk sebesar ${
          manualConfirmTarget ? formatRupiah(manualConfirmTarget.amount) : ''
        } untuk ${manualConfirmTarget?.orderCode} sudah diterima di rekening merchant sebelum menandai Lunas.`}
        confirmLabel="Ya, Tandai Lunas"
        onConfirm={() => {
          if (manualConfirmTarget) {
            completePaymentSuccess(manualConfirmTarget.id, 'admin_manual');
          }
          setManualConfirmTarget(null);
        }}
        onCancel={() => setManualConfirmTarget(null)}
      />
    </div>
  );
};

export const AdminBillsView: React.FC = () => {
  const { bills, residents, createMonthlyBill } = useKosku();
  const [selectedResidentId, setSelectedResidentId] = useState(residents[0]?.id || '');
  const [periodLabel, setPeriodLabel] = useState('Sewa Bulan Februari 2027');
  const [dueDate, setDueDate] = useState('2027-02-05');

  useEffect(() => {
    if (residents.length === 0) {
      setSelectedResidentId('');
      return;
    }
    if (!residents.some((r) => r.id === selectedResidentId)) {
      setSelectedResidentId(residents[0].id);
    }
  }, [residents, selectedResidentId]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedResidentId) return;
    createMonthlyBill(selectedResidentId, periodLabel, dueDate);
  };

  return (
    <div className="space-y-6">
      <GlassCard deep className="p-6">
        <h2 className="text-base font-semibold text-[#F0F5F7] mb-4">
          Buat Tagihan Sewa Bulanan
        </h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Penghuni Aktif</label>
            <select
              value={selectedResidentId}
              onChange={(e) => setSelectedResidentId(e.target.value)}
              disabled={residents.length === 0}
              className="w-full glass-input px-3.5 py-2.5 text-sm disabled:opacity-60"
            >
              {residents.length === 0 ? (
                <option value="" className="bg-[#101820]">
                  Belum ada penghuni aktif
                </option>
              ) : (
                residents.map((r) => (
                  <option key={r.id} value={r.id} className="bg-[#101820]">
                    {r.fullName} (Kamar {r.roomNumber})
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Periode Tagihan</label>
            <input
              type="text"
              required
              value={periodLabel}
              onChange={(e) => setPeriodLabel(e.target.value)}
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Jatuh Tempo</label>
            <input
              type="date"
              required
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
          </div>
          <GlassButton
            type="submit"
            variant="primary"
            size="md"
            disabled={residents.length === 0 || !selectedResidentId}
          >
            <Plus className="w-4 h-4" />
            <span>Terbitkan Tagihan</span>
          </GlassButton>
        </form>
        {residents.length === 0 && (
          <p className="text-xs text-[#F2C94C] mt-3">
            Belum ada penghuni aktif. Setujui pesanan atau verifikasi pembayaran QRIS terlebih dahulu agar tagihan bulanan dapat diterbitkan.
          </p>
        )}
      </GlassCard>

      <GlassCard deep className="p-5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                <th className="py-3 px-3 font-medium">Kode Tagihan</th>
                <th className="py-3 px-3 font-medium">Penghuni</th>
                <th className="py-3 px-3 font-medium">Kamar</th>
                <th className="py-3 px-3 font-medium">Periode</th>
                <th className="py-3 px-3 font-medium">Jatuh Tempo</th>
                <th className="py-3 px-3 font-medium">Nominal</th>
                <th className="py-3 px-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((b) => (
                <tr key={b.id} className="border-b border-white/10">
                  <td className="py-3.5 px-3 font-mono text-xs text-[#F0F5F7] tabular-nums">
                    {b.billCode}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-[#F0F5F7]">{b.userName}</td>
                  <td className="py-3.5 px-3 text-xs text-[#B8D0DE]">
                    Kamar {b.roomNumber} · Lt {b.floor}
                  </td>
                  <td className="py-3.5 px-3 text-xs text-[#F0F5F7]">{b.periodLabel}</td>
                  <td className="py-3.5 px-3 text-xs text-[#B8D0DE]">{formatDateID(b.dueDate)}</td>
                  <td className="py-3.5 px-3 font-semibold text-[#F0F5F7] tabular-nums">
                    {formatRupiah(b.amount)}
                  </td>
                  <td className="py-3.5 px-3">
                    <StatusBadge status={b.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
};

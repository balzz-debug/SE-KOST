import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Building2,
  ClipboardList,
  Edit3,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { IMG_DELUXE, IMG_STANDARD, IMG_STUDIO } from '../../data/initialData';
import { formatDateTimeID, formatRupiah, readImageFileAsDataUrl } from '../../lib/supabaseClient';
import type { Room, RoomStatus } from '../../types/kosku';
import {
  ConfirmModal,
  EmptyState,
  GlassButton,
  GlassCard,
  Pagination,
  SafeImage,
  StatusBadge,
} from '../ui/GlassPrimitives';

export const AdminOverviewView: React.FC = () => {
  const { rooms, bookings, payments, residents, setAdminTab } = useKosku();

  const occupiedCount = rooms.filter((r) => r.status === 'Terisi').length;
  const availableCount = rooms.filter((r) => r.status === 'Tersedia').length;
  const heldCount = rooms.filter((r) => r.status === 'Ditahan').length;
  const occupancyPct = rooms.length ? Math.round((occupiedCount / rooms.length) * 100) : 0;

  const pendingBookings = bookings.filter(
    (b) => b.bookingStatus === 'Menunggu Pembayaran' || b.bookingStatus === 'Menunggu Persetujuan'
  ).length;

  const totalRevenue = payments
    .filter((p) => p.status === 'Lunas')
    .reduce((sum, p) => sum + p.amount, 0);

  const stats = [
    {
      label: 'Total Kamar',
      value: `${rooms.length} Unit`,
      sub: `${availableCount} Tersedia · ${heldCount} Ditahan`,
      icon: BedDouble,
    },
    {
      label: 'Tingkat Okupansi',
      value: `${occupancyPct}%`,
      sub: `${occupiedCount} dari ${rooms.length} kamar terisi`,
      icon: Building2,
    },
    {
      label: 'Pemesanan Menunggu',
      value: `${pendingBookings} Pesanan`,
      sub: `${residents.filter((r) => r.active).length} penghuni aktif`,
      icon: ClipboardList,
    },
    {
      label: 'Pendapatan QRIS Lunas',
      value: formatRupiah(totalRevenue),
      sub: `${payments.filter((p) => p.status === 'Lunas').length} transaksi terverifikasi`,
      icon: TrendingUp,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <GlassCard key={s.label} deep className="p-5 flex flex-col justify-between gap-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#B8D0DE]">{s.label}</span>
                <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#B8D0DE]">
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-semibold text-[#F0F5F7] tabular-nums">{s.value}</p>
                <p className="text-xs text-[#B8D0DE] mt-1">{s.sub}</p>
              </div>
            </GlassCard>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <GlassCard deep className="xl:col-span-7 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#F0F5F7]">Pemesanan Terbaru</h2>
            <GlassButton variant="glass" size="sm" onClick={() => setAdminTab('pemesanan')}>
              Kelola Semua
            </GlassButton>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                  <th className="py-2.5 px-2 font-medium">Kode</th>
                  <th className="py-2.5 px-2 font-medium">Pemesan</th>
                  <th className="py-2.5 px-2 font-medium">Kamar</th>
                  <th className="py-2.5 px-2 font-medium">Pembayaran</th>
                  <th className="py-2.5 px-2 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="border-b border-white/10">
                    <td className="py-3 px-2 font-mono text-xs text-[#F0F5F7] tabular-nums">
                      {b.bookingCode}
                    </td>
                    <td className="py-3 px-2 text-xs text-[#F0F5F7]">{b.userName}</td>
                    <td className="py-3 px-2 text-xs text-[#B8D0DE]">
                      {b.roomNumber} · Lt {b.floor}
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={b.paymentStatus} />
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={b.bookingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>

        <GlassCard deep className="xl:col-span-5 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[#F0F5F7]">Transaksi QRIS Terbaru</h2>
            <GlassButton variant="glass" size="sm" onClick={() => setAdminTab('pembayaran')}>
              Lihat Semua
            </GlassButton>
          </div>
          <div className="space-y-3">
            {payments.slice(0, 4).map((tx) => (
              <div
                key={tx.id}
                className="rounded-2xl bg-white/6 border border-white/15 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <QrCode className="w-3.5 h-3.5 text-[#B8D0DE] shrink-0" />
                    <span className="text-xs font-mono font-semibold text-[#F0F5F7] truncate">
                      {tx.orderCode}
                    </span>
                  </div>
                  <p className="text-xs text-[#B8D0DE] mt-0.5 truncate">
                    {tx.userName} · {formatDateTimeID(tx.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-[#F0F5F7] tabular-nums">
                    {formatRupiah(tx.amount)}
                  </p>
                  <div className="mt-1">
                    <StatusBadge status={tx.status} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  );
};

export const AdminRoomsView: React.FC = () => {
  const {
    rooms,
    saveRoom,
    updateRoomStatus,
    deleteRoom,
    hasUnsyncedRooms,
    syncRoomsToSupabase,
    addToast,
  } = useKosku();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [editingRoom, setEditingRoom] = useState<Partial<Room> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);
  const [forceDeleteTarget, setForceDeleteTarget] = useState<{
    room: Room;
    linkedLabel: string;
  } | null>(null);
  const [syncing, setSyncing] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rooms;
    return rooms.filter(
      (r) =>
        r.roomNumber.toLowerCase().includes(q) ||
        r.name.toLowerCase().includes(q) ||
        String(r.floor).includes(q)
    );
  }, [rooms, search]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const openCreateModal = () => {
    setEditingRoom({
      roomNumber: '',
      floor: 1,
      name: '',
      pricePerMonth: 1800000,
      deposit: 500000,
      sizeSqm: 16,
      facilities: ['AC Inverter', 'Kasur Springbed', 'Kamar Mandi Dalam', 'WiFi 150 Mbps'],
      rules: ['Jam bertamu maksimal pukul 22.00 WIB', 'Dilarang merokok di dalam kamar'],
      status: 'Tersedia',
      photoUrl: IMG_DELUXE,
      galleryUrls: [IMG_DELUXE, IMG_STUDIO, IMG_STANDARD],
      description: '',
    });
  };

  const handleSaveForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;
    await saveRoom({
      id: editingRoom.id,
      roomNumber: editingRoom.roomNumber || '103',
      floor: Number(editingRoom.floor || 1),
      name: editingRoom.name || 'Kamar Baru',
      pricePerMonth: Number(editingRoom.pricePerMonth || 1500000),
      deposit: Number(editingRoom.deposit || 0),
      sizeSqm: Number(editingRoom.sizeSqm || 16),
      facilities: editingRoom.facilities || ['AC Inverter', 'WiFi 150 Mbps'],
      rules: editingRoom.rules || ['Dilarang merokok di dalam kamar'],
      status: (editingRoom.status as RoomStatus) || 'Tersedia',
      photoUrl: editingRoom.photoUrl || IMG_STANDARD,
      galleryUrls: editingRoom.galleryUrls?.length
        ? editingRoom.galleryUrls
        : [editingRoom.photoUrl || IMG_STANDARD],
      description: editingRoom.description || 'Kamar modern siap huni.',
    });
    setEditingRoom(null);
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncRoomsToSupabase();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {hasUnsyncedRooms && (
        <GlassCard deep className="p-4 border-[#F2C94C]/50 bg-[#F2C94C]/10 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#F0F5F7] leading-relaxed">
            <p className="font-semibold text-[#F2C94C]">
              Ada kamar lokal yang belum tersinkron ke database Supabase
            </p>
            <p className="text-[#B8D0DE]">
              Klik tombol di samping agar semua kamar memiliki ID UUID resmi dan bisa dipesan pelanggan.
            </p>
          </div>
          <GlassButton variant="primary" size="sm" disabled={syncing} onClick={handleSync}>
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkronkan Kamar ke Supabase'}</span>
          </GlassButton>
        </GlassCard>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative flex-1 min-w-[240px] max-w-sm">
          <Search className="w-4 h-4 text-[#B8D0DE] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Cari nomor kamar, tipe, atau lantai..."
            className="w-full glass-input pl-10 pr-4 py-2.5 text-sm"
          />
        </div>
        <GlassButton variant="primary" size="md" onClick={openCreateModal}>
          <Plus className="w-4 h-4" />
          <span>Tambah Kamar</span>
        </GlassButton>
      </div>

      {paginated.length === 0 ? (
        <EmptyState
          title="Kamar Tidak Ditemukan"
          description="Belum ada kamar yang cocok dengan pencarian Anda."
          actionLabel="Tambah Kamar Baru"
          onAction={openCreateModal}
        />
      ) : (
        <GlassCard deep className="p-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                  <th className="py-3 px-3 font-medium">Kamar</th>
                  <th className="py-3 px-3 font-medium">Lantai</th>
                  <th className="py-3 px-3 font-medium">Harga / Bulan</th>
                  <th className="py-3 px-3 font-medium">Ukuran</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                  <th className="py-3 px-3 font-medium text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((room) => (
                  <tr key={room.id} className="border-b border-white/10 hover:bg-white/6">
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded-xl overflow-hidden shrink-0 border border-white/20">
                          <SafeImage src={room.photoUrl} alt={room.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <p className="font-semibold text-[#F0F5F7]">
                            Kamar {room.roomNumber} · {room.name}
                          </p>
                          <p className="text-xs text-[#B8D0DE] truncate max-w-[240px]">
                            {room.facilities.slice(0, 3).join(', ')}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE] tabular-nums">
                      Lantai {room.floor}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#F0F5F7] tabular-nums">
                      {formatRupiah(room.pricePerMonth)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE] tabular-nums">
                      {room.sizeSqm} m²
                    </td>
                    <td className="py-3.5 px-3">
                      <select
                        value={room.status}
                        onChange={(e) =>
                          updateRoomStatus(room.id, e.target.value as RoomStatus)
                        }
                        aria-label={`Ubah status Kamar ${room.roomNumber}`}
                        className="glass-input px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        <option value="Tersedia" className="bg-[#101820]">Tersedia</option>
                        <option value="Ditahan" className="bg-[#101820]">Ditahan</option>
                        <option value="Terisi" className="bg-[#101820]">Terisi</option>
                        <option value="Perbaikan" className="bg-[#101820]">Perbaikan</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        <GlassButton
                          variant="glass"
                          size="sm"
                          onClick={() => setEditingRoom(room)}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </GlassButton>
                        <GlassButton
                          variant="danger"
                          size="sm"
                          onClick={() => setDeleteTarget(room)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </GlassButton>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalItems={filtered.length}
            onPageChange={setPage}
          />
        </GlassCard>
      )}

      {/* Room Add/Edit Modal */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 bg-[#101820]/75 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <GlassCard deep className="w-full max-w-xl p-6 sm:p-7 relative my-6">
            <button
              type="button"
              onClick={() => setEditingRoom(null)}
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#B8D0DE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <h2 className="text-xl font-semibold text-[#F0F5F7] mb-5">
              {editingRoom.id ? `Edit Kamar ${editingRoom.roomNumber}` : 'Tambah Kamar Baru'}
            </h2>

            <form onSubmit={handleSaveForm} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Nomor Kamar</label>
                  <input
                    type="text"
                    required
                    value={editingRoom.roomNumber || ''}
                    onChange={(e) => setEditingRoom({ ...editingRoom, roomNumber: e.target.value })}
                    placeholder="203"
                    className="w-full glass-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Lantai</label>
                  <input
                    type="number"
                    min={1}
                    max={15}
                    required
                    value={editingRoom.floor ?? 1}
                    onChange={(e) => setEditingRoom({ ...editingRoom, floor: Number(e.target.value) })}
                    className="w-full glass-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Status</label>
                  <select
                    value={editingRoom.status || 'Tersedia'}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, status: e.target.value as RoomStatus })
                    }
                    className="w-full glass-input px-3.5 py-2.5 text-sm"
                  >
                    <option value="Tersedia" className="bg-[#101820]">Tersedia</option>
                    <option value="Ditahan" className="bg-[#101820]">Ditahan</option>
                    <option value="Terisi" className="bg-[#101820]">Terisi</option>
                    <option value="Perbaikan" className="bg-[#101820]">Perbaikan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Nama Tipe Kamar</label>
                <input
                  type="text"
                  required
                  value={editingRoom.name || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  placeholder="Deluxe Balcony"
                  className="w-full glass-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Harga / Bulan (Rp)</label>
                  <input
                    type="number"
                    min={100000}
                    step={50000}
                    required
                    value={editingRoom.pricePerMonth ?? 1800000}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, pricePerMonth: Number(e.target.value) })
                    }
                    className="w-full glass-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Deposit (Rp)</label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={editingRoom.deposit ?? 500000}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, deposit: Number(e.target.value) })
                    }
                    className="w-full glass-input px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Ukuran (m²)</label>
                  <input
                    type="number"
                    min={6}
                    value={editingRoom.sizeSqm ?? 16}
                    onChange={(e) =>
                      setEditingRoom({ ...editingRoom, sizeSqm: Number(e.target.value) })
                    }
                    className="w-full glass-input px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
                  Fasilitas (pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={(editingRoom.facilities || []).join(', ')}
                  onChange={(e) =>
                    setEditingRoom({
                      ...editingRoom,
                      facilities: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  className="w-full glass-input px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="space-y-2.5">
                <label className="block text-xs font-medium text-[#B8D0DE]">Foto Kamar</label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="w-24 h-16 rounded-xl overflow-hidden border border-white/20 shrink-0">
                    <SafeImage
                      src={editingRoom.photoUrl || IMG_STANDARD}
                      alt={editingRoom.name || 'Preview foto kamar'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <select
                      value={
                        [IMG_STANDARD, IMG_DELUXE, IMG_STUDIO].includes(editingRoom.photoUrl || '')
                          ? editingRoom.photoUrl || IMG_STANDARD
                          : '__custom__'
                      }
                      onChange={(e) => {
                        if (e.target.value !== '__custom__') {
                          setEditingRoom({
                            ...editingRoom,
                            photoUrl: e.target.value,
                            galleryUrls: [e.target.value, IMG_DELUXE, IMG_STUDIO],
                          });
                        }
                      }}
                      className="w-full glass-input px-3.5 py-2 text-sm"
                    >
                      {![IMG_STANDARD, IMG_DELUXE, IMG_STUDIO].includes(editingRoom.photoUrl || '') && (
                        <option value="__custom__" className="bg-[#101820]">
                          Foto Lokal Terunggah
                        </option>
                      )}
                      <option value={IMG_STANDARD} className="bg-[#101820]">Standard Cozy Interior</option>
                      <option value={IMG_DELUXE} className="bg-[#101820]">Deluxe Corner Interior</option>
                      <option value={IMG_STUDIO} className="bg-[#101820]">Executive Studio Interior</option>
                    </select>
                    <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-xs font-medium text-[#F0F5F7] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5 text-[#B8D0DE]" />
                      <span>Unggah Foto dari Perangkat</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          try {
                            const dataUrl = await readImageFileAsDataUrl(file);
                            setEditingRoom((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    photoUrl: dataUrl,
                                    galleryUrls: [
                                      dataUrl,
                                      ...(prev.galleryUrls || []).filter(
                                        (u) => u && u !== prev.photoUrl && u !== dataUrl
                                      ),
                                    ],
                                  }
                                : prev
                            );
                          } catch (err) {
                            addToast({
                              type: 'error',
                              title: 'Gagal Memuat Foto Kamar',
                              description:
                                err instanceof Error ? err.message : 'Format file tidak didukung.',
                            });
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Deskripsi</label>
                <textarea
                  rows={2}
                  value={editingRoom.description || ''}
                  onChange={(e) => setEditingRoom({ ...editingRoom, description: e.target.value })}
                  className="w-full glass-input px-3.5 py-2.5 text-sm resize-none"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <GlassButton type="button" variant="glass" onClick={() => setEditingRoom(null)}>
                  Batal
                </GlassButton>
                <GlassButton type="submit" variant="primary">
                  Simpan Kamar
                </GlassButton>
              </div>
            </form>
          </GlassCard>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus Kamar ${deleteTarget?.roomNumber}?`}
        description="Data kamar ini akan langsung hilang dari daftar kamar di website publik."
        confirmLabel="Ya, Hapus Kamar"
        variant="danger"
        onConfirm={async () => {
          const target = deleteTarget;
          setDeleteTarget(null);
          if (!target) return;
          const res = await deleteRoom(target.id, false);
          if (res.needsForce) {
            setForceDeleteTarget({
              room: target,
              linkedLabel: res.linkedLabel || 'riwayat transaksi lain',
            });
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmModal
        open={Boolean(forceDeleteTarget)}
        title={`Hapus Permanen Kamar ${forceDeleteTarget?.room.roomNumber}?`}
        description={`Kamar ini masih terhubung dengan ${forceDeleteTarget?.linkedLabel}. Jika Anda melanjutkan, kamar beserta seluruh riwayat pesanan, penghuni, tagihan, dan pembayaran terkait akan dihapus permanen.`}
        confirmLabel="Hapus Permanen"
        variant="danger"
        onConfirm={async () => {
          const target = forceDeleteTarget;
          setForceDeleteTarget(null);
          if (!target) return;
          await deleteRoom(target.room.id, true);
        }}
        onCancel={() => setForceDeleteTarget(null)}
      />
    </div>
  );
};

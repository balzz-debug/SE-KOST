import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  ImagePlus,
  Lock,
  Plus,
  QrCode,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { IMG_LOUNGE, IMG_ROOFTOP } from '../../data/initialData';
import { SUPABASE_SECURITY_CHECKLIST, SUPABASE_SQL_SNIPPET } from '../../data/supabaseSqlGuide';
import {
  formatDateID,
  formatRupiah,
  readImageFileAsDataUrl,
  resolveAssetUrl,
} from '../../lib/supabaseClient';
import type { FacilityItem } from '../../types/kosku';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  SafeImage,
  StatusBadge,
} from '../ui/GlassPrimitives';

export const AdminResidentsView: React.FC = () => {
  const { residents } = useKosku();

  return (
    <div className="space-y-6">
      {residents.length === 0 ? (
        <EmptyState
          title="Belum Ada Penghuni Aktif"
          description="Penghuni yang menyelesaikan pembayaran QRIS pemesanan kamar akan tampil di daftar ini."
        />
      ) : (
        <GlassCard deep className="p-5 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/15 text-xs text-[#B8D0DE]">
                  <th className="py-3 px-3 font-medium">Nama Penghuni</th>
                  <th className="py-3 px-3 font-medium">Kontak</th>
                  <th className="py-3 px-3 font-medium">Kamar</th>
                  <th className="py-3 px-3 font-medium">Sewa Bulanan</th>
                  <th className="py-3 px-3 font-medium">Mulai Masuk</th>
                  <th className="py-3 px-3 font-medium">Akhir Kontrak</th>
                  <th className="py-3 px-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {residents.map((r) => (
                  <tr key={r.id} className="border-b border-white/10">
                    <td className="py-3.5 px-3 font-semibold text-[#F0F5F7]">{r.fullName}</td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE]">
                      <p>{r.phone}</p>
                      <p>{r.email}</p>
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#F0F5F7]">
                      Kamar {r.roomNumber} · {r.roomName}
                    </td>
                    <td className="py-3.5 px-3 font-semibold text-[#F0F5F7] tabular-nums">
                      {formatRupiah(r.monthlyRent)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE]">
                      {formatDateID(r.checkInDate)}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#B8D0DE]">
                      {formatDateID(r.contractEndDate)}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={r.active ? 'Aktif' : 'Selesai'} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}
    </div>
  );
};

export const AdminFacilitiesAndGalleryView: React.FC = () => {
  const {
    facilities,
    gallery,
    addFacility,
    deleteFacility,
    addGalleryItem,
    deleteGalleryItem,
    addToast,
  } = useKosku();

  const [facName, setFacName] = useState('');
  const [facCat, setFacCat] = useState<'Kamar' | 'Umum'>('Umum');
  const [facDesc, setFacDesc] = useState('');

  const [galTitle, setGalTitle] = useState('');
  const [galCat, setGalCat] = useState('Fasilitas Umum');
  const [galUrl, setGalUrl] = useState(IMG_LOUNGE);
  const [galFileName, setGalFileName] = useState('');
  const [galUploading, setGalUploading] = useState(false);

  const handleUploadGalleryFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setGalUploading(true);
    try {
      const dataUrl = await readImageFileAsDataUrl(file);
      setGalUrl(dataUrl);
      setGalFileName(file.name);
      if (!galTitle.trim()) {
        setGalTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '));
      }
      addToast({
        type: 'success',
        title: 'Foto Siap Ditambahkan',
        description: `${file.name} berhasil dimuat dan dioptimalkan.`,
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Gagal Memuat Gambar',
        description: err instanceof Error ? err.message : 'Format file tidak didukung.',
      });
    } finally {
      setGalUploading(false);
    }
  };

  const handleAddFac = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!facName.trim()) return;
    await addFacility({
      name: facName.trim(),
      category: facCat,
      description: facDesc.trim() || 'Tersedia untuk seluruh penghuni.',
      iconKey: 'shield' as FacilityItem['iconKey'],
    });
    setFacName('');
    setFacDesc('');
  };

  const handleAddGal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim() || !galUrl) return;
    setGalUploading(true);
    try {
      await addGalleryItem({ title: galTitle.trim(), category: galCat, imageUrl: galUrl });
      setGalTitle('');
      setGalFileName('');
      setGalUrl(IMG_LOUNGE);
    } finally {
      setGalUploading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <GlassCard deep className="p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[#F0F5F7]">Kelola Fasilitas Publik</h2>
        <form onSubmit={handleAddFac} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              value={facName}
              onChange={(e) => setFacName(e.target.value)}
              placeholder="Nama fasilitas..."
              className="sm:col-span-2 glass-input px-3.5 py-2 text-sm"
            />
            <select
              value={facCat}
              onChange={(e) => setFacCat(e.target.value as 'Kamar' | 'Umum')}
              className="glass-input px-3.5 py-2 text-sm"
            >
              <option value="Umum" className="bg-[#101820]">Area Umum</option>
              <option value="Kamar" className="bg-[#101820]">Dalam Kamar</option>
            </select>
          </div>
          <div className="flex gap-3">
            <input
              type="text"
              value={facDesc}
              onChange={(e) => setFacDesc(e.target.value)}
              placeholder="Deskripsi singkat..."
              className="flex-1 glass-input px-3.5 py-2 text-sm"
            />
            <GlassButton type="submit" variant="primary" size="sm">
              <Plus className="w-4 h-4" />
              <span>Tambah</span>
            </GlassButton>
          </div>
        </form>

        <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
          {facilities.map((f) => (
            <div
              key={f.id}
              className="rounded-2xl bg-white/6 border border-white/15 p-3.5 flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-sm font-semibold text-[#F0F5F7]">
                  {f.name} <span className="text-xs font-normal text-[#B8D0DE]">· {f.category}</span>
                </p>
                <p className="text-xs text-[#B8D0DE]">{f.description}</p>
              </div>
              <button
                type="button"
                onClick={() => deleteFacility(f.id)}
                className="p-2 text-[#EB7A7A] hover:bg-[#EB7A7A]/15 rounded-xl cursor-pointer"
                aria-label="Hapus fasilitas"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </GlassCard>

      <GlassCard deep className="p-6 space-y-5">
        <h2 className="text-lg font-semibold text-[#F0F5F7]">Kelola Galeri Foto</h2>
        <form onSubmit={handleAddGal} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={galTitle}
              onChange={(e) => setGalTitle(e.target.value)}
              placeholder="Judul foto..."
              className="glass-input px-3.5 py-2 text-sm"
            />
            <select
              value={galFileName ? '__custom__' : galUrl}
              onChange={(e) => {
                if (e.target.value !== '__custom__') {
                  setGalFileName('');
                  setGalUrl(e.target.value);
                }
              }}
              className="glass-input px-3.5 py-2 text-sm"
            >
              {galFileName && (
                <option value="__custom__" className="bg-[#101820]">
                  File Lokal: {galFileName}
                </option>
              )}
              <option value={IMG_LOUNGE} className="bg-[#101820]">Coworking & Dapur</option>
              <option value={IMG_ROOFTOP} className="bg-[#101820]">Rooftop & Parkir</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/25 text-xs font-medium text-[#F0F5F7] cursor-pointer transition-colors">
              <ImagePlus className="w-4 h-4 text-[#B8D0DE]" />
              <span>{galUploading ? 'Memproses...' : 'Pilih Foto dari Perangkat'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadGalleryFile}
                className="hidden"
                disabled={galUploading}
              />
            </label>
            {galFileName && (
              <div className="flex items-center gap-2 text-xs text-[#6FCF97] min-w-0">
                <span className="truncate max-w-[180px]">{galFileName}</span>
                <button
                  type="button"
                  onClick={() => {
                    setGalFileName('');
                    setGalUrl(IMG_LOUNGE);
                  }}
                  className="text-[#EB7A7A] hover:opacity-80 cursor-pointer"
                  aria-label="Hapus file lokal"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="w-14 h-10 rounded-xl overflow-hidden border border-white/20 shrink-0">
              <SafeImage src={galUrl} alt={galTitle || 'Preview galeri'} className="w-full h-full object-cover" />
            </div>
            <input
              type="text"
              value={galCat}
              onChange={(e) => setGalCat(e.target.value)}
              placeholder="Kategori"
              className="flex-1 glass-input px-3.5 py-2 text-sm"
            />
            <GlassButton type="submit" variant="primary" size="sm" disabled={galUploading}>
              <Plus className="w-4 h-4" />
              <span>Tambah Foto</span>
            </GlassButton>
          </div>
        </form>

        <div className="grid grid-cols-2 gap-3 max-h-[360px] overflow-y-auto pr-1">
          {gallery.map((g) => (
            <div
              key={g.id}
              className="relative rounded-2xl overflow-hidden border border-white/20 h-32 group"
            >
              <SafeImage src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/85 via-transparent to-transparent" />
              <button
                type="button"
                onClick={() => deleteGalleryItem(g.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#101820]/75 text-[#EB7A7A] flex items-center justify-center cursor-pointer"
                aria-label="Hapus foto"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <p className="absolute bottom-2 left-2.5 right-2.5 text-xs font-medium text-[#F0F5F7] truncate">
                {g.title}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};

export const AdminReportsView: React.FC = () => {
  const { payments, rooms, addToast } = useKosku();

  const paidTx = payments.filter((p) => p.status === 'Lunas');
  const totalRevenue = paidTx.reduce((sum, tx) => sum + tx.amount, 0);
  const potentialMonthly = rooms.reduce((sum, r) => sum + r.pricePerMonth, 0);

  const floors = Array.from(
    new Set([...rooms.map((r) => r.floor), ...paidTx.map((p) => p.floor)])
  ).sort((a, b) => a - b);
  const reportFloors = floors.length > 0 ? floors : [1, 2, 3];

  const exportCsv = () => {
    const csvCell = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const header = 'Kode Transaksi,Kode Pesanan,Pemesan,Kamar,Nominal,Metode,Status,Waktu\n';
    const rows = payments
      .map((p) =>
        [
          csvCell(p.paymentCode),
          csvCell(p.orderCode),
          csvCell(p.userName),
          csvCell(`Kamar ${p.roomNumber}`),
          p.amount,
          csvCell(p.method),
          csvCell(p.status),
          csvCell(p.paidAt || p.createdAt),
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const todayLocal = new Intl.DateTimeFormat('en-CA').format(new Date());
    link.download = `Laporan-Keuangan-SE-KOST-${todayLocal}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast({ type: 'success', title: 'Laporan CSV Diunduh' });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <GlassCard deep className="p-6">
          <p className="text-xs text-[#B8D0DE]">Total Pemasukan Terverifikasi</p>
          <p className="text-2xl font-semibold text-[#6FCF97] tabular-nums mt-1">
            {formatRupiah(totalRevenue)}
          </p>
        </GlassCard>
        <GlassCard deep className="p-6">
          <p className="text-xs text-[#B8D0DE]">Potensi Pendapatan Bulanan (100% Terisi)</p>
          <p className="text-2xl font-semibold text-[#F0F5F7] tabular-nums mt-1">
            {formatRupiah(potentialMonthly)}
          </p>
        </GlassCard>
        <GlassCard deep className="p-6 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#B8D0DE]">Transaksi Lunas</p>
            <p className="text-2xl font-semibold text-[#F0F5F7] tabular-nums mt-1">
              {paidTx.length} Transaksi
            </p>
          </div>
          <GlassButton variant="primary" size="sm" onClick={exportCsv}>
            <Download className="w-4 h-4" />
            <span>Unduh CSV</span>
          </GlassButton>
        </GlassCard>
      </div>

      <GlassCard deep className="p-6">
        <h2 className="text-base font-semibold text-[#F0F5F7] mb-4">
          Ringkasan Pendapatan per Lantai
        </h2>
        <div className="space-y-3">
          {reportFloors.map((fl) => {
            const floorTotal = paidTx
              .filter((p) => p.floor === fl)
              .reduce((sum, p) => sum + p.amount, 0);
            const pct = totalRevenue > 0 ? Math.round((floorTotal / totalRevenue) * 100) : 0;
            return (
              <div key={fl} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="text-[#F0F5F7] font-medium">Lantai {fl}</span>
                  <span className="text-[#B8D0DE] tabular-nums">
                    {formatRupiah(floorTotal)} ({pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#7394AC]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
};

export const AdminSettingsView: React.FC = () => {
  const { settings, updateSettings, supabaseConnected, addToast } = useKosku();
  const [form, setForm] = useState(settings);

  React.useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleUploadQrisImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      addToast({ type: 'error', title: 'Ukuran file maksimal 2 MB' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, qrisImageUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  const copySqlGuide = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SQL_SNIPPET);
      addToast({
        type: 'success',
        title: 'Ringkasan SQL Disalin',
        description: 'File lengkap ada di /supabase/schema.sql di repositori proyek.',
      });
    } catch {
      addToast({ type: 'info', title: 'Lihat file /supabase/schema.sql' });
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* General Kos & Telegram Settings */}
        <GlassCard deep className="xl:col-span-6 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F5F7]">Identitas Kos & Telegram Admin</h2>
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Nama Brand Kos</label>
            <input
              type="text"
              required
              value={form.kosName}
              onChange={(e) => setForm({ ...form, kosName: e.target.value })}
              className="w-full glass-input px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Alamat Lengkap</label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full glass-input px-4 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
              Username Telegram Admin (tujuan tombol Komplain)
            </label>
            <input
              type="text"
              required
              value={form.telegramUsername}
              onChange={(e) => setForm({ ...form, telegramUsername: e.target.value.replace(/^@/, '') })}
              placeholder="muhammad"
              className="w-full glass-input px-4 py-2.5 text-sm"
            />
          </div>
          <div className="pt-2">
            <GlassButton type="submit" variant="primary" size="md">
              <Save className="w-4 h-4" />
              <span>Simpan Semua Pengaturan</span>
            </GlassButton>
          </div>
        </GlassCard>

        {/* QRIS Payment Configuration */}
        <GlassCard deep className="xl:col-span-6 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#B8D0DE]" />
              <h2 className="text-lg font-semibold text-[#F0F5F7]">Pembayaran QRIS</h2>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer text-xs font-medium text-[#F0F5F7]">
              <input
                type="checkbox"
                checked={form.qrisActive}
                onChange={(e) => setForm({ ...form, qrisActive: e.target.checked })}
                className="w-4 h-4 accent-[#7394AC]"
              />
              <span>{form.qrisActive ? 'Aktif' : 'Nonaktif'}</span>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-1">Nama Merchant QRIS</label>
              <input
                type="text"
                required
                value={form.qrisMerchantName}
                onChange={(e) => setForm({ ...form, qrisMerchantName: e.target.value })}
                className="w-full glass-input px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
                Batas Waktu Bayar (Jam)
              </label>
              <input
                type="number"
                min={1}
                max={72}
                required
                value={form.qrisExpiryHours}
                onChange={(e) => setForm({ ...form, qrisExpiryHours: Number(e.target.value) })}
                className="w-full glass-input px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">
              Upload Gambar QRIS Anda (Tampil langsung saat pelanggan klik Pesan & Bayar)
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-xs font-medium text-[#F0F5F7] cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>{form.qrisImageUrl ? 'Ganti Gambar QRIS' : 'Unggah Gambar QRIS'}</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleUploadQrisImage}
                  className="hidden"
                />
              </label>
              {form.qrisImageUrl && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, qrisImageUrl: '' })}
                  className="text-xs text-[#EB7A7A] hover:underline cursor-pointer"
                >
                  Hapus Gambar
                </button>
              )}
            </div>
            {form.qrisImageUrl ? (
              <div className="mt-3 flex items-center gap-3">
                <div className="p-2 bg-white rounded-xl inline-block">
                  <img
                    src={resolveAssetUrl(form.qrisImageUrl)}
                    alt="Preview QRIS Merchant"
                    className="w-28 h-28 object-contain"
                  />
                </div>
                <p className="text-xs text-[#6FCF97]">
                  Gambar QRIS siap ditampilkan ke calon penghuni. Jangan lupa klik &ldquo;Simpan Semua Pengaturan&rdquo;.
                </p>
              </div>
            ) : (
              <p className="text-xs text-[#F2C94C] mt-2">
                Belum ada gambar QRIS diunggah. Unggah foto/PNG QRIS Anda di sini agar langsung muncul pada modal pembayaran.
              </p>
            )}
          </div>
        </GlassCard>
      </form>

      {/* Supabase Connection & Security Blueprint */}
      <GlassCard deep className="p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#7394AC]/25 border border-white/25 flex items-center justify-center text-[#B8D0DE]">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#F0F5F7]">
                Integrasi Database & Keamanan Supabase
              </h2>
              <p className="text-xs text-[#B8D0DE]">
                Skema SQL lengkap + Row Level Security (RLS) tersedia di file /supabase/schema.sql
              </p>
            </div>
          </div>
          <StatusBadge
            status={supabaseConnected ? 'Terhubung ke Supabase' : 'Mode Pratinjau Lokal'}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {SUPABASE_SECURITY_CHECKLIST.map((item) => (
            <div key={item.title} className="rounded-2xl bg-white/6 border border-white/15 p-4">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck className="w-4 h-4 text-[#6FCF97] shrink-0" />
                <h3 className="text-sm font-semibold text-[#F0F5F7]">{item.title}</h3>
              </div>
              <p className="text-xs text-[#B8D0DE] leading-relaxed">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="rounded-2xl bg-[#101820]/70 border border-white/20 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-xs font-medium text-[#B8D0DE]">
              <Lock className="w-3.5 h-3.5 text-[#6FCF97]" />
              <span>Langkah Cepat Koneksi ke Supabase</span>
            </span>
            <GlassButton type="button" variant="glass" size="sm" onClick={copySqlGuide}>
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Ringkasan SQL</span>
            </GlassButton>
          </div>
          <ol className="text-xs text-[#F0F5F7]/90 space-y-1.5 list-decimal list-inside">
            <li>Buat proyek baru di Supabase Dashboard dan buka menu SQL Editor.</li>
            <li>Jalankan isi file <code className="text-[#B8D0DE]">/supabase/schema.sql</code> untuk membuat tabel, RLS, dan fungsi RPC anti-double-booking.</li>
            <li>Isi variabel <code className="text-[#B8D0DE]">VITE_SUPABASE_URL</code> dan <code className="text-[#B8D0DE]">VITE_SUPABASE_ANON_KEY</code> pada Secrets / <code className="text-[#B8D0DE]">.env</code>.</li>
            <li>Ubah kolom <code className="text-[#B8D0DE]">role</code> akun pengelola Anda di tabel <code className="text-[#B8D0DE]">profiles</code> menjadi <code className="text-[#6FCF97]">admin</code>.</li>
          </ol>
          <div className="flex items-center gap-2 text-[11px] text-[#6FCF97] pt-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Klien @supabase/supabase-js sudah terpasang dan otomatis aktif saat env diisi.</span>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

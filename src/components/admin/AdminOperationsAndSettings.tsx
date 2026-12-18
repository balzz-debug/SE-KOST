import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Database,
  Download,
  ExternalLink,
  ImagePlus,
  LocateFixed,
  Lock,
  MapPin,
  MessageSquareQuote,
  Pencil,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { HERO_IMAGE, IMG_LOUNGE, IMG_ROOFTOP } from '../../data/initialData';
import { SUPABASE_SECURITY_CHECKLIST, SUPABASE_SQL_SNIPPET } from '../../data/supabaseSqlGuide';
import {
  formatDateID,
  formatRupiah,
  getGoogleMapsEmbedUrl,
  getGoogleMapsShareUrl,
  parseGoogleMapsCoords,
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
    testimonials,
    addFacility,
    deleteFacility,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    addTestimonial,
    updateTestimonial,
    deleteTestimonial,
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

  const [testiName, setTestiName] = useState('');
  const [testiRole, setTestiRole] = useState('');
  const [testiQuote, setTestiQuote] = useState('');
  const [editingTestiId, setEditingTestiId] = useState<string | null>(null);
  const [testiSaving, setTestiSaving] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [rawTelegramText, setRawTelegramText] = useState('');

  const parseTelegramTemplate = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const namaMatch = text.match(/Nama\s*:\s*(.+)/i);
    const infoMatch = text.match(/Info Penghuni\s*:\s*(.+)/i);
    const expMatch = text.match(/Bagaimana pengalaman Anda\s*:\s*([\s\S]*?)(?:\nKesan \/ Saran\s*:|$)/i);
    const saranMatch = text.match(/Kesan \/ Saran\s*:\s*(.+)/i);

    const parsedName = namaMatch?.[1]?.trim();
    const parsedRole = infoMatch?.[1]?.trim();
    const parsedExp = expMatch?.[1]?.trim();
    const parsedSaran = saranMatch?.[1]?.trim();

    if (parsedName && !parsedName.startsWith('[')) setTestiName(parsedName);
    if (parsedRole && !parsedRole.startsWith('[')) setTestiRole(parsedRole);
    if (parsedExp && !parsedExp.startsWith('[')) {
      setTestiQuote(parsedSaran ? `${parsedExp} ${parsedSaran}` : parsedExp);
    } else if (!namaMatch && !infoMatch && !expMatch) {
      setTestiQuote(text);
    }
    setRawTelegramText('');
    setShowPasteBox(false);
    addToast({
      type: 'success',
      title: 'Pesan Telegram Dimuat',
      description: 'Silakan periksa kembali teks sebelum disimpan ke halaman Beranda.',
    });
  };

  const resetTestiForm = () => {
    setTestiName('');
    setTestiRole('');
    setTestiQuote('');
    setEditingTestiId(null);
  };

  const handleSaveTesti = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = testiName.trim();
    const cleanRole = testiRole.trim() || 'Penghuni SE KOST';
    const cleanQuote = testiQuote.trim();
    if (!cleanName || !cleanQuote) return;

    setTestiSaving(true);
    try {
      if (editingTestiId) {
        const ok = await updateTestimonial(editingTestiId, {
          name: cleanName,
          role: cleanRole,
          quote: cleanQuote,
        });
        if (ok) resetTestiForm();
      } else {
        const ok = await addTestimonial({
          name: cleanName,
          role: cleanRole,
          quote: cleanQuote,
        });
        if (ok) resetTestiForm();
      }
    } finally {
      setTestiSaving(false);
    }
  };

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
    <div className="space-y-6">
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
          {gallery.map((g) => (
            <div
              key={g.id}
              className="rounded-2xl overflow-hidden border border-white/20 bg-white/5 flex flex-col"
            >
              <div className="relative h-28 group">
                <SafeImage src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/85 via-transparent to-transparent" />
                <div className="absolute top-2 right-2 flex items-center gap-1.5">
                  <label
                    className="w-7 h-7 rounded-full bg-[#101820]/80 hover:bg-[#101820] text-[#B8D0DE] flex items-center justify-center cursor-pointer border border-white/20"
                    title="Ganti foto dari perangkat"
                  >
                    <Upload className="w-3.5 h-3.5" />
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
                          await updateGalleryItem(g.id, { imageUrl: dataUrl });
                        } catch (err) {
                          addToast({
                            type: 'error',
                            title: 'Gagal Mengganti Foto',
                            description:
                              err instanceof Error ? err.message : 'Format file tidak didukung.',
                          });
                        }
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteGalleryItem(g.id)}
                    className="w-7 h-7 rounded-full bg-[#101820]/80 hover:bg-[#101820] text-[#EB7A7A] flex items-center justify-center cursor-pointer border border-white/20"
                    aria-label="Hapus foto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="absolute bottom-1.5 left-2.5 right-2.5 text-xs font-medium text-[#F0F5F7] truncate">
                  {g.title}
                </p>
              </div>
              <div className="px-2.5 py-2 flex items-center justify-between gap-2 text-[11px] text-[#B8D0DE]">
                <span className="truncate">{g.category}</span>
                <label className="text-[#F0F5F7] hover:text-[#B8D0DE] font-medium cursor-pointer shrink-0 underline">
                  Ganti Foto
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
                        await updateGalleryItem(g.id, { imageUrl: dataUrl });
                      } catch (err) {
                        addToast({
                          type: 'error',
                          title: 'Gagal Mengganti Foto',
                          description:
                            err instanceof Error ? err.message : 'Format file tidak didukung.',
                        });
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
      </div>

      {/* Kelola Pengalaman Penghuni (Testimoni) */}
      <GlassCard deep className="p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2AABEE]/20 border border-[#2AABEE]/35 flex items-center justify-center text-[#2AABEE] shrink-0">
              <MessageSquareQuote className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#F0F5F7]">
                Kelola Pengalaman Penghuni (Testimoni)
              </h2>
              <p className="text-xs text-[#B8D0DE] mt-0.5">
                Baca pengalaman yang masuk lewat Telegram admin, lalu tambahkan atau sunting di sini agar tampil di bagian Pengalaman Penghuni pada Beranda.
              </p>
            </div>
          </div>
          <GlassButton
            type="button"
            variant="glass"
            size="sm"
            onClick={() => setShowPasteBox((v) => !v)}
          >
            <Copy className="w-3.5 h-3.5 text-[#2AABEE]" />
            <span>{showPasteBox ? 'Tutup Kotak Tempel' : 'Isi Cepat dari Telegram'}</span>
          </GlassButton>
        </div>

        {showPasteBox && (
          <div className="rounded-2xl bg-[#101820]/70 border border-[#2AABEE]/35 p-4 space-y-3">
            <p className="text-xs text-[#B8D0DE]">
              Salin pesan pengalaman pelanggan dari Telegram, lalu tempel di bawah ini untuk mengisi kolom secara otomatis.
            </p>
            <textarea
              rows={4}
              value={rawTelegramText}
              onChange={(e) => setRawTelegramText(e.target.value)}
              placeholder={`Nama: Nadia Kusuma\nInfo Penghuni: Penghuni Lantai 2\nBagaimana pengalaman Anda: Kamarnya bersih dan tenang...`}
              className="w-full glass-input px-3.5 py-2.5 text-xs sm:text-sm resize-none"
            />
            <div className="flex justify-end gap-2">
              <GlassButton
                type="button"
                variant="glass"
                size="sm"
                onClick={() => {
                  setRawTelegramText('');
                  setShowPasteBox(false);
                }}
              >
                Batal
              </GlassButton>
              <GlassButton
                type="button"
                variant="primary"
                size="sm"
                disabled={!rawTelegramText.trim()}
                onClick={() => parseTelegramTemplate(rawTelegramText)}
              >
                Terapkan ke Formulir
              </GlassButton>
            </div>
          </div>
        )}

        <form onSubmit={handleSaveTesti} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              value={testiName}
              onChange={(e) => setTestiName(e.target.value)}
              placeholder="Nama penghuni (mis: Nadia Kusuma)"
              className="glass-input px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              value={testiRole}
              onChange={(e) => setTestiRole(e.target.value)}
              placeholder="Kamar / Lantai / Profesi (mis: Penghuni Lantai 2)"
              className="glass-input px-3.5 py-2 text-sm"
            />
          </div>
          <textarea
            rows={3}
            required
            value={testiQuote}
            onChange={(e) => setTestiQuote(e.target.value)}
            placeholder="Isi pengalaman penghuni yang dibaca dari Telegram..."
            className="w-full glass-input px-3.5 py-2.5 text-sm resize-none"
          />
          <div className="flex flex-wrap items-center justify-end gap-2.5">
            {editingTestiId && (
              <GlassButton type="button" variant="glass" size="sm" onClick={resetTestiForm}>
                Batal Edit
              </GlassButton>
            )}
            <GlassButton type="submit" variant="primary" size="sm" disabled={testiSaving}>
              {editingTestiId ? (
                <>
                  <Save className="w-4 h-4" />
                  <span>{testiSaving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>{testiSaving ? 'Menyimpan...' : 'Tambah Pengalaman'}</span>
                </>
              )}
            </GlassButton>
          </div>
        </form>

        {testimonials.length === 0 ? (
          <div className="rounded-2xl bg-white/5 border border-dashed border-white/20 p-6 text-center text-xs text-[#B8D0DE]">
            Belum ada pengalaman penghuni yang ditambahkan. Tambahkan cerita pertama dari pesan Telegram di atas.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {testimonials.map((t) => (
              <div
                key={t.id}
                className={`rounded-2xl bg-white/6 border p-4 flex flex-col justify-between gap-3 ${
                  editingTestiId === t.id ? 'border-[#7394AC]' : 'border-white/15'
                }`}
              >
                <p className="text-xs sm:text-sm text-[#F0F5F7]/90 leading-relaxed">
                  “{t.quote}”
                </p>
                <div className="pt-3 border-t border-white/15 flex items-end justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F0F5F7] truncate">{t.name}</p>
                    <p className="text-[11px] text-[#B8D0DE] truncate">{t.role}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTestiId(t.id);
                        setTestiName(t.name);
                        setTestiRole(t.role);
                        setTestiQuote(t.quote);
                      }}
                      className="p-2 text-[#B8D0DE] hover:text-[#F0F5F7] hover:bg-white/10 rounded-xl cursor-pointer"
                      aria-label="Edit pengalaman"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingTestiId === t.id) resetTestiForm();
                        deleteTestimonial(t.id);
                      }}
                      className="p-2 text-[#EB7A7A] hover:bg-[#EB7A7A]/15 rounded-xl cursor-pointer"
                      aria-label="Hapus pengalaman"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
  const [newHighlight, setNewHighlight] = useState('');
  const [mapsInput, setMapsInput] = useState(settings.googleMapsUrl || '');
  const [locating, setLocating] = useState(false);

  React.useEffect(() => {
    setForm(settings);
    setMapsInput(settings.googleMapsUrl || '');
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

  const handleUploadHeroImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await readImageFileAsDataUrl(file, 1600, 0.84);
      setForm((prev) => ({ ...prev, heroImageUrl: dataUrl }));
      addToast({
        type: 'success',
        title: 'Foto Beranda Dimuat',
        description: 'Klik "Simpan Semua Pengaturan" untuk menerapkannya di halaman utama.',
      });
    } catch (err) {
      addToast({
        type: 'error',
        title: 'Gagal Memuat Foto Beranda',
        description: err instanceof Error ? err.message : 'Format file tidak didukung.',
      });
    }
  };

  const handleApplyMapsInput = (value: string) => {
    setMapsInput(value);
    const trimmed = value.trim();
    const isUrl = trimmed.startsWith('https://') || trimmed.startsWith('http://');
    const coords = parseGoogleMapsCoords(trimmed);
    setForm((prev) => ({
      ...prev,
      googleMapsUrl: isUrl ? trimmed : prev.googleMapsUrl,
      mapLat: coords ? coords.lat : prev.mapLat,
      mapLng: coords ? coords.lng : prev.mapLng,
    }));
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      addToast({
        type: 'error',
        title: 'GPS Tidak Didukung',
        description: 'Browser Anda tidak mendukung deteksi lokasi otomatis.',
      });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const url = `https://www.google.com/maps?q=${lat},${lng}`;
        setForm((prev) => ({
          ...prev,
          mapLat: lat,
          mapLng: lng,
          googleMapsUrl: url,
        }));
        setMapsInput(url);
        setLocating(false);
        addToast({
          type: 'success',
          title: 'Lokasi GPS Berhasil Diambil',
          description: `Koordinat ${lat}, ${lng}. Jangan lupa klik "Simpan Semua Pengaturan".`,
        });
      },
      (err) => {
        setLocating(false);
        addToast({
          type: 'error',
          title: 'Gagal Mengambil Lokasi',
          description:
            err.code === 1
              ? 'Izin lokasi ditolak di browser. Anda tetap bisa menempel link sharelok Google Maps secara manual.'
              : 'Pastikan GPS/lokasi perangkat aktif lalu coba lagi.',
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleAddHighlight = () => {
    const text = newHighlight.trim();
    if (!text) return;
    setForm((prev) => ({
      ...prev,
      strategicHighlights: [...(prev.strategicHighlights || []), text],
    }));
    setNewHighlight('');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedHighlights = (form.strategicHighlights || [])
      .map((s) => s.trim())
      .filter(Boolean);
    updateSettings({
      ...form,
      strategicHighlights:
        cleanedHighlights.length > 0
          ? cleanedHighlights
          : ['6 menit ke Stasiun MRT Cipete Raya'],
    });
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

        {/* Home Hero Image Configuration */}
        <GlassCard deep className="xl:col-span-5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ImagePlus className="w-5 h-5 text-[#B8D0DE]" />
              <h2 className="text-lg font-semibold text-[#F0F5F7]">Foto Utama Beranda (Home)</h2>
            </div>
            <button
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, heroImageUrl: HERO_IMAGE }))}
              className="inline-flex items-center gap-1 text-xs text-[#B8D0DE] hover:text-[#F0F5F7] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Default</span>
            </button>
          </div>

          <div className="relative h-44 rounded-2xl overflow-hidden border border-white/20">
            <SafeImage
              src={form.heroImageUrl || HERO_IMAGE}
              alt="Preview foto utama beranda"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/75 via-transparent to-transparent" />
            <span className="absolute bottom-2.5 left-3 text-xs font-medium text-[#F0F5F7]">
              {form.heroLocationLabel || 'Kemang Timur, Jakarta Selatan'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 text-xs font-medium text-[#F0F5F7] cursor-pointer">
              <Upload className="w-3.5 h-3.5" />
              <span>Ganti Foto Beranda (File Lokal)</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadHeroImage}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
              Label Lokasi di Foto Beranda
            </label>
            <input
              type="text"
              value={form.heroLocationLabel || ''}
              onChange={(e) => setForm({ ...form, heroLocationLabel: e.target.value })}
              placeholder="Kemang Timur, Jakarta Selatan"
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
          </div>
        </GlassCard>

        {/* Lokasi Strategis & Google Maps Sharelok */}
        <GlassCard deep className="xl:col-span-7 p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#6FCF97]" />
              <h2 className="text-lg font-semibold text-[#F0F5F7]">
                Lokasi Strategis & Google Maps (Sharelok)
              </h2>
            </div>
            <GlassButton
              type="button"
              variant="glass"
              size="sm"
              onClick={handleGetCurrentLocation}
              disabled={locating}
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>{locating ? 'Mencari GPS...' : 'Ambil Lokasi GPS Saat Ini'}</span>
            </GlassButton>
          </div>

          <div className="space-y-2.5">
            <label className="block text-xs font-medium text-[#B8D0DE]">
              Poin Lokasi Strategis (contoh: 6 menit ke Stasiun...)
            </label>
            <div className="space-y-2">
              {(form.strategicHighlights || []).map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const nextList = [...(form.strategicHighlights || [])];
                      nextList[idx] = e.target.value;
                      setForm({ ...form, strategicHighlights: nextList });
                    }}
                    className="flex-1 glass-input px-3.5 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextList = (form.strategicHighlights || []).filter((_, i) => i !== idx);
                      setForm({ ...form, strategicHighlights: nextList });
                    }}
                    className="p-2 text-[#EB7A7A] hover:bg-[#EB7A7A]/15 rounded-xl cursor-pointer"
                    aria-label="Hapus poin lokasi"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newHighlight}
                onChange={(e) => setNewHighlight(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddHighlight();
                  }
                }}
                placeholder="Tambah poin baru, mis: 5 menit ke Kampus / Mall..."
                className="flex-1 glass-input px-3.5 py-2 text-sm"
              />
              <GlassButton type="button" variant="glass" size="sm" onClick={handleAddHighlight}>
                <Plus className="w-4 h-4" />
                <span>Tambah</span>
              </GlassButton>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
                Label Kiri Peta
              </label>
              <input
                type="text"
                value={form.mapAccessLeft || ''}
                onChange={(e) => setForm({ ...form, mapAccessLeft: e.target.value })}
                placeholder="Akses Mobil 2 Arah"
                className="w-full glass-input px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
                Label Kanan Peta
              </label>
              <input
                type="text"
                value={form.mapAccessRight || ''}
                onChange={(e) => setForm({ ...form, mapAccessRight: e.target.value })}
                placeholder="Parkir Dalam Berpagar"
                className="w-full glass-input px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-medium text-[#B8D0DE]">
              Tempel Link Sharelok Google Maps atau Koordinat (otomatis mengisi titik peta)
            </label>
            <input
              type="text"
              value={mapsInput}
              onChange={(e) => handleApplyMapsInput(e.target.value)}
              placeholder="https://www.google.com/maps/@-6.2724,106.8192,17z atau -6.2724, 106.8192"
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-[#B8D0DE] mb-1">Latitude</label>
                <input
                  type="text"
                  value={form.mapLat || ''}
                  onChange={(e) => setForm({ ...form, mapLat: e.target.value })}
                  placeholder="-6.2724"
                  className="w-full glass-input px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] text-[#B8D0DE] mb-1">Longitude</label>
                <input
                  type="text"
                  value={form.mapLng || ''}
                  onChange={(e) => setForm({ ...form, mapLng: e.target.value })}
                  placeholder="106.8192"
                  className="w-full glass-input px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-white/20 bg-[#101820]/60">
            <iframe
              title="Preview Google Maps SE KOST"
              src={getGoogleMapsEmbedUrl(form)}
              className="w-full h-48 border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <div className="px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#B8D0DE] border-t border-white/15">
              <span className="tabular-nums">
                Titik: {form.mapLat}, {form.mapLng}
              </span>
              <a
                href={getGoogleMapsShareUrl(form)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#6FCF97] hover:underline"
              >
                <ExternalLink className="w-3 h-3" />
                <span>Cek di Google Maps</span>
              </a>
            </div>
          </div>

          <div className="pt-1 flex justify-end">
            <GlassButton type="submit" variant="primary" size="md">
              <Save className="w-4 h-4" />
              <span>Simpan Semua Pengaturan</span>
            </GlassButton>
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

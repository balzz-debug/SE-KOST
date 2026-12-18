import React, { useState } from 'react';
import {
  ArrowRight,
  Bath,
  BedDouble,
  Camera,
  Car,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  DoorClosed,
  Droplets,
  Laptop,
  MapPin,
  MessageSquarePlus,
  Navigation,
  QrCode,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Utensils,
  Wifi,
  Wind,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import type { FacilityItem } from '../../types/kosku';
import { HERO_IMAGE } from '../../data/initialData';
import {
  formatRupiah,
  getGoogleMapsEmbedUrl,
  getGoogleMapsShareUrl,
} from '../../lib/supabaseClient';
import {
  GlassButton,
  GlassCard,
  SafeImage,
  StatusBadge,
  TelegramButton,
} from '../ui/GlassPrimitives';
import { TelegramMessageModal, type TelegramTemplateTab } from './TelegramMessageModal';

export const HomePage: React.FC = () => {
  const { rooms, facilities, gallery, testimonials, settings, navigatePublic, startBookingFlow } =
    useKosku();
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [templateModalTab, setTemplateModalTab] = useState<TelegramTemplateTab>('pengalaman');

  const openTemplateModal = (tab: TelegramTemplateTab) => {
    setTemplateModalTab(tab);
    setTemplateModalOpen(true);
  };

  const featuredRooms = rooms.slice(0, 6);
  const availableCount = rooms.filter((r) => r.status === 'Tersedia').length;

  const advantages = [
    {
      icon: ShieldCheck,
      title: 'Aman 24 Jam',
      desc: 'Akses gerbang smart-lock dan pemantauan CCTV di seluruh area koridor dan parkir.',
    },
    {
      icon: Wifi,
      title: 'WiFi Cepat 150 Mbps',
      desc: 'Jaringan fiber optik simetris dengan access point terdedikasi di setiap lantai.',
    },
    {
      icon: MapPin,
      title: 'Dekat Kampus & Kantor',
      desc: 'Berjarak 7 menit menuju koridor perkantoran utama, MRT, dan kawasan kuliner.',
    },
    {
      icon: CreditCard,
      title: 'Harga Transparan',
      desc: 'Biaya sewa dan deposit tertera jelas sejak awal dengan bukti pembayaran QRIS resmi.',
    },
  ];

  const facilityIconMap: Record<
    FacilityItem['iconKey'],
    React.ComponentType<{ className?: string }>
  > = {
    ac: Wind,
    bed: BedDouble,
    wardrobe: DoorClosed,
    bath: Bath,
    wifi: Wifi,
    parking: Car,
    kitchen: Utensils,
    laundry: Droplets,
    shield: ShieldCheck,
    cctv: Camera,
    lounge: Sparkles,
    desk: Laptop,
  };

  const bookingSteps = [
    {
      step: '01',
      icon: Sparkles,
      title: 'Pilih Kamar',
      desc: 'Tentukan lantai, fasilitas, dan unit kamar yang berstatus Tersedia.',
    },
    {
      step: '02',
      icon: UserPlus,
      title: 'Daftar / Login',
      desc: 'Masuk dengan akun penghuni untuk mengunci kamar pilihan Anda.',
    },
    {
      step: '03',
      icon: ClipboardCheck,
      title: 'Kirim Pesanan',
      desc: 'Pilih tanggal masuk dan durasi sewa dengan ringkasan biaya otomatis.',
    },
    {
      step: '04',
      icon: QrCode,
      title: 'Bayar QRIS & Masuk',
      desc: 'Scan kode QRIS untuk verifikasi instan dan kamar langsung siap ditempati.',
    },
  ];

  return (
    <div className="pt-28 pb-12">
      {/* 1. HERO SECTION */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#B8D0DE] mb-3 tracking-wide">
              {settings.kosName} · {availableCount} Kamar Tersedia Sekarang
            </p>
            <h1
              className="text-4xl sm:text-5xl lg:text-[52px] font-semibold text-[#F0F5F7] leading-[1.12] tracking-tight mb-5"
              style={{ textWrap: 'balance' }}
            >
              Hunian Kos Modern, Tenang, dan Serba Transparan.
            </h1>
            <p className="text-base sm:text-lg text-[#B8D0DE] leading-relaxed max-w-xl mb-8">
              Nikmati kamar siap huni dengan fasilitas lengkap, pemesanan online yang mengunci unit secara otomatis, serta pembayaran QRIS instan tanpa biaya tersembunyi.
            </p>
            <div className="flex flex-wrap items-center gap-3.5">
              <GlassButton
                variant="primary"
                size="lg"
                onClick={() => navigatePublic('kamar')}
              >
                <span>Lihat Kamar</span>
                <ArrowRight className="w-4 h-4" />
              </GlassButton>
              <GlassButton
                variant="glass"
                size="lg"
                onClick={() => {
                  const firstAvailable = rooms.find((r) => r.status === 'Tersedia');
                  if (firstAvailable) {
                    startBookingFlow(firstAvailable.id);
                  } else {
                    navigatePublic('kamar');
                  }
                }}
              >
                <span>Pesan Sekarang</span>
              </GlassButton>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <GlassCard className="w-full p-2.5 overflow-hidden flex flex-col">
              <div className="relative rounded-[18px] overflow-hidden flex-1 min-h-[300px] lg:min-h-[420px]">
                <SafeImage
                  src={settings.heroImageUrl || HERO_IMAGE}
                  alt={`Eksterior modern ${settings.kosName}`}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/75 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-4 text-xs text-[#F0F5F7]">
                  <span>{settings.heroLocationLabel || 'Kemang Timur, Jakarta Selatan'}</span>
                  <span className="tabular-nums font-medium text-[#B8D0DE]">
                    Mulai{' '}
                    {rooms.length > 0
                      ? formatRupiah(Math.min(...rooms.map((r) => r.pricePerMonth)))
                      : '-'}{' '}
                    / bulan
                  </span>
                </div>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 2. KEUNGGULAN */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {advantages.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.title} deep interactive className="p-6 flex flex-col gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#7394AC]/25 border border-white/25 flex items-center justify-center text-[#B8D0DE]">
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-semibold text-[#F0F5F7]">{item.title}</h2>
                <p className="text-sm text-[#B8D0DE] leading-relaxed">{item.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* 3. KAMAR TERSEDIA */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] tracking-tight">
              Pilihan Kamar {settings.kosName}
            </h2>
            <p className="text-sm text-[#B8D0DE] mt-1.5">
              Status ketersediaan diperbarui langsung secara real-time dari sistem pengelola.
            </p>
          </div>
          <GlassButton variant="glass" size="md" onClick={() => navigatePublic('kamar')}>
            <span>Lihat Semua Kamar</span>
            <ArrowRight className="w-4 h-4" />
          </GlassButton>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRooms.map((room) => {
            const isAvailable = room.status === 'Tersedia';
            return (
              <GlassCard
                key={room.id}
                deep
                interactive={isAvailable}
                className={`overflow-hidden flex flex-col ${!isAvailable ? 'opacity-70' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => navigatePublic('detail-kamar', room.id)}
                  className="relative h-52 w-full overflow-hidden text-left cursor-pointer"
                >
                  <SafeImage
                    src={room.photoUrl}
                    alt={`Kamar ${room.roomNumber} ${room.name}`}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/80 via-[#101820]/10 to-transparent" />
                  <div className="absolute top-3.5 right-3.5">
                    <StatusBadge status={room.status} />
                  </div>
                  <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-[#F0F5F7]">
                    <span className="font-semibold">Kamar {room.roomNumber}</span>
                    <span className="text-[#B8D0DE]">Lantai {room.floor} · {room.sizeSqm} m²</span>
                  </div>
                </button>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => navigatePublic('detail-kamar', room.id)}
                      className="text-lg font-semibold text-[#F0F5F7] hover:text-[#B8D0DE] text-left cursor-pointer"
                    >
                      {room.name}
                    </button>
                  </div>

                  <p className="text-xs text-[#B8D0DE] mb-4 line-clamp-2">
                    {room.facilities.slice(0, 4).join(' · ')}
                  </p>

                  <div className="mt-auto pt-4 border-t border-white/15 flex items-center justify-between gap-3">
                    <div>
                      <span className="text-lg font-semibold text-[#F0F5F7] tabular-nums">
                        {formatRupiah(room.pricePerMonth)}
                      </span>
                      <span className="text-xs text-[#B8D0DE]"> / bulan</span>
                    </div>

                    <GlassButton
                      variant={isAvailable ? 'primary' : 'glass'}
                      size="sm"
                      disabled={!isAvailable}
                      onClick={() => startBookingFlow(room.id)}
                    >
                      {isAvailable ? 'Pesan Kamar' : room.status}
                    </GlassButton>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* 4. FASILITAS */}
      {facilities.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] tracking-tight">
                Fasilitas Lengkap Siap Pakai
              </h2>
              <p className="text-sm text-[#B8D0DE] mt-1.5">
                Seluruh kebutuhan harian penghuni tersedia di dalam kamar maupun area bersama.
              </p>
            </div>
            <GlassButton variant="glass" size="sm" onClick={() => navigatePublic('fasilitas')}>
              <span>Detail Fasilitas</span>
            </GlassButton>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {facilities.slice(0, 8).map((fac) => {
              const Icon = facilityIconMap[fac.iconKey] || Sparkles;
              return (
                <GlassCard
                  key={fac.id}
                  deep
                  interactive
                  className="p-5 flex items-center gap-3.5"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center text-[#B8D0DE] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-sm font-medium text-[#F0F5F7]">{fac.name}</span>
                </GlassCard>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. GALERI FOTO */}
      {gallery.length > 0 && (
        <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] tracking-tight">
                Galeri Lingkungan {settings.kosName}
              </h2>
              <p className="text-sm text-[#B8D0DE] mt-1.5">
                Potret asli kamar, ruang kerja bersama, dapur bersih, dan area parkir.
              </p>
            </div>
            <GlassButton variant="glass" size="sm" onClick={() => navigatePublic('galeri-lokasi')}>
              <span>Buka Galeri Lengkap</span>
            </GlassButton>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.slice(0, 6).map((item) => (
              <GlassCard
                key={item.id}
                deep
                interactive
                onClick={() => navigatePublic('galeri-lokasi')}
                className="p-2 cursor-pointer overflow-hidden"
              >
                <div className="relative h-52 rounded-[18px] overflow-hidden">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/80 via-transparent to-transparent" />
                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <p className="text-xs text-[#B8D0DE]">{item.category}</p>
                    <p className="text-sm font-semibold text-[#F0F5F7]">{item.title}</p>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </section>
      )}

      {/* 6. CARA PESAN */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="mb-8">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] tracking-tight">
            Cara Pesan Kamar dalam 4 Langkah
          </h2>
          <p className="text-sm text-[#B8D0DE] mt-1.5">
            Proses cepat dan aman tanpa perlu survei berulang kali.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {bookingSteps.map((s) => {
            const Icon = s.icon;
            return (
              <GlassCard key={s.step} deep className="p-6 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#7394AC] tabular-nums">
                    Langkah {s.step}
                  </span>
                  <Icon className="w-5 h-5 text-[#B8D0DE]" />
                </div>
                <h3 className="text-base font-semibold text-[#F0F5F7]">{s.title}</h3>
                <p className="text-sm text-[#B8D0DE] leading-relaxed">{s.desc}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* 7. TESTIMONI */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] tracking-tight">
              Pengalaman Penghuni {settings.kosName}
            </h2>
            <p className="text-sm text-[#B8D0DE] mt-1.5">
              Cerita nyata dari penghuni yang aktif menggunakan layanan {settings.kosName}.
            </p>
          </div>
          <GlassButton
            variant="glass"
            size="sm"
            onClick={() => openTemplateModal('pengalaman')}
          >
            <MessageSquarePlus className="w-4 h-4 text-[#2AABEE]" />
            <span>Kirim Pengalaman Anda</span>
          </GlassButton>
        </div>

        {testimonials.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <GlassCard key={t.id} deep className="p-6 flex flex-col justify-between gap-5">
                <p className="text-sm text-[#F0F5F7]/90 leading-relaxed">“{t.quote}”</p>
                <div className="pt-4 border-t border-white/15">
                  <p className="text-sm font-semibold text-[#F0F5F7]">{t.name}</p>
                  <p className="text-xs text-[#B8D0DE] mt-0.5">{t.role}</p>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard deep className="p-8 text-center flex flex-col items-center gap-3">
            <p className="text-sm font-medium text-[#F0F5F7]">
              Belum ada pengalaman penghuni yang ditampilkan.
            </p>
            <p className="text-xs text-[#B8D0DE] max-w-md">
              Pernah atau sedang tinggal di {settings.kosName}? Bagikan pengalaman Anda memakai template pesan langsung sebelum dikirim ke Telegram admin.
            </p>
            <GlassButton
              variant="primary"
              size="sm"
              onClick={() => openTemplateModal('pengalaman')}
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Tulis Pengalaman Pertama</span>
            </GlassButton>
          </GlassCard>
        )}
      </section>

      {/* 8. LOKASI */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <GlassCard deep className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-semibold text-[#F0F5F7]">Lokasi Strategis</h2>
              <p className="text-sm text-[#B8D0DE] leading-relaxed">{settings.address}</p>
              <ul className="space-y-2.5 text-sm text-[#F0F5F7]/90">
                {(settings.strategicHighlights?.length
                  ? settings.strategicHighlights
                  : [
                      '6 menit ke Stasiun MRT Cipete Raya',
                      '8 menit ke Kawasan Bisnis TB Simatupang',
                      '3 menit ke Minimarket, Klinik, & Kafe',
                    ]
                ).map((item, idx) => (
                  <li key={`${idx}-${item}`} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#6FCF97] shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <a
                  href={getGoogleMapsShareUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7394AC] hover:bg-[#89A8BE] text-[#101820] font-semibold px-5 py-2.5 text-sm transition-colors"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Buka di Google Maps</span>
                </a>
                <GlassButton
                  variant="glass"
                  size="md"
                  onClick={() => navigatePublic('galeri-lokasi')}
                >
                  <Navigation className="w-4 h-4" />
                  <span>Detail Lokasi & Akses</span>
                </GlassButton>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[20px] overflow-hidden border border-white/25 bg-[#101820]/60 relative flex flex-col">
                <div className="relative h-[250px] w-full">
                  <iframe
                    title={`Peta lokasi ${settings.kosName}`}
                    src={getGoogleMapsEmbedUrl(settings)}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#101820]/80 border-t border-white/15 text-xs text-[#B8D0DE]">
                  <span>{settings.mapAccessLeft || 'Akses Mobil 2 Arah'}</span>
                  <span className="tabular-nums text-[#F0F5F7]/80">
                    {settings.mapLat}, {settings.mapLng}
                  </span>
                  <span>{settings.mapAccessRight || 'Parkir Dalam Berpagar'}</span>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* 9. BANTUAN DAN KOMPLAIN */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <GlassCard deep className="p-8 sm:p-10 text-center flex flex-col items-center">
          <h2 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] max-w-2xl mb-3">
            Ada kendala atau keluhan? Hubungi kami lewat Telegram
          </h2>
          <p className="text-sm text-[#B8D0DE] max-w-xl mb-6">
            Seluruh pertanyaan kamar, permintaan perbaikan fasilitas, maupun keluhan penghuni ditangani langsung oleh tim pengelola melalui Telegram resmi {settings.kosName}.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <GlassButton
              variant="glass"
              size="lg"
              onClick={() => openTemplateModal('keluhan')}
            >
              <MessageSquarePlus className="w-4 h-4 text-[#2AABEE]" />
              <span>Tulis Pesan dengan Template</span>
            </GlassButton>
            <TelegramButton
              username={settings.telegramUsername}
              label="Chat Langsung via Telegram"
              size="lg"
              prefillText={`Halo Admin ${settings.kosName}, saya ingin bertanya mengenai kamar/layanan ${settings.kosName}.`}
            />
          </div>
        </GlassCard>
      </section>

      {/* 10. FOOTER */}
      <footer className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-4">
        <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 text-sm">
          <div>
            <p className="text-lg font-semibold text-[#F0F5F7]">{settings.kosName}</p>
            <p className="text-xs text-[#B8D0DE] mt-1">{settings.address}</p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#F0F5F7]/85">
            <button type="button" onClick={() => navigatePublic('beranda')} className="hover:text-[#B8D0DE] cursor-pointer">
              Beranda
            </button>
            <button type="button" onClick={() => navigatePublic('kamar')} className="hover:text-[#B8D0DE] cursor-pointer">
              Kamar
            </button>
            <button type="button" onClick={() => navigatePublic('fasilitas')} className="hover:text-[#B8D0DE] cursor-pointer">
              Fasilitas
            </button>
            <button type="button" onClick={() => navigatePublic('galeri-lokasi')} className="hover:text-[#B8D0DE] cursor-pointer">
              Galeri & Lokasi
            </button>
            <a
              href={`https://t.me/${settings.telegramUsername.replace(/^@/, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2AABEE] hover:underline"
            >
              Telegram @{settings.telegramUsername.replace(/^@/, '')}
            </a>
          </div>

          <p className="text-xs text-[#B8D0DE]">
            © {new Date().getFullYear()} {settings.kosName}
          </p>
        </div>
      </footer>

      <TelegramMessageModal
        open={templateModalOpen}
        initialTab={templateModalTab}
        onClose={() => setTemplateModalOpen(false)}
      />
    </div>
  );
};

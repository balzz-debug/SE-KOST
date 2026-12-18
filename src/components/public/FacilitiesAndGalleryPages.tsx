import React, { useState } from 'react';
import {
  Bath,
  BedDouble,
  Camera,
  Car,
  DoorClosed,
  Droplets,
  Laptop,
  MapPin,
  ShieldCheck,
  Sparkles,
  Train,
  Utensils,
  Wifi,
  Wind,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import type { FacilityItem } from '../../types/kosku';
import { GlassButton, GlassCard, SafeImage, TelegramButton } from '../ui/GlassPrimitives';

const iconMap: Record<FacilityItem['iconKey'], React.ComponentType<{ className?: string }>> = {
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

export const FacilitiesPage: React.FC = () => {
  const { facilities, settings, navigatePublic } = useKosku();

  const roomFacilities = facilities.filter((f) => f.category === 'Kamar');
  const commonFacilities = facilities.filter((f) => f.category === 'Umum');

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#F0F5F7] tracking-tight">
            Fasilitas {settings.kosName}
          </h1>
          <p className="text-sm sm:text-base text-[#B8D0DE] mt-2 max-w-2xl">
            Dirancang untuk kenyamanan istirahat dan produktivitas harian tanpa biaya tambahan tersembunyi.
          </p>
        </div>
        <GlassButton variant="primary" onClick={() => navigatePublic('kamar')}>
          Pilih Kamar Sekarang
        </GlassButton>
      </div>

      <section>
        <h2 className="text-xl font-semibold text-[#F0F5F7] mb-5">Fasilitas di Dalam Kamar</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {roomFacilities.map((fac) => {
            const Icon = iconMap[fac.iconKey] || Sparkles;
            return (
              <GlassCard key={fac.id} deep interactive className="p-6 flex flex-col gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#7394AC]/25 border border-white/25 flex items-center justify-center text-[#B8D0DE]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#F0F5F7]">{fac.name}</h3>
                <p className="text-sm text-[#B8D0DE] leading-relaxed">{fac.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-[#F0F5F7] mb-5">Fasilitas Umum & Keamanan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {commonFacilities.map((fac) => {
            const Icon = iconMap[fac.iconKey] || Sparkles;
            return (
              <GlassCard key={fac.id} deep interactive className="p-6 flex flex-col gap-3">
                <div className="w-11 h-11 rounded-2xl bg-white/12 border border-white/25 flex items-center justify-center text-[#B8D0DE]">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-[#F0F5F7]">{fac.name}</h3>
                <p className="text-sm text-[#B8D0DE] leading-relaxed">{fac.description}</p>
              </GlassCard>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export const GalleryAndLocationPage: React.FC = () => {
  const { gallery, settings } = useKosku();
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 space-y-16">
      <section>
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-semibold text-[#F0F5F7] tracking-tight">
            Galeri Foto & Lokasi
          </h1>
          <p className="text-sm sm:text-base text-[#B8D0DE] mt-2">
            Dokumentasi ruang kamar, area bersama, dan akses transportasi di sekitar {settings.kosName}.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {gallery.map((item) => (
            <GlassCard
              key={item.id}
              deep
              interactive
              onClick={() => setLightboxUrl(item.imageUrl)}
              className="p-2.5 cursor-pointer overflow-hidden"
            >
              <div className="relative h-60 rounded-[18px] overflow-hidden">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/80 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4">
                  <p className="text-xs text-[#B8D0DE]">{item.category}</p>
                  <p className="text-sm font-semibold text-[#F0F5F7]">{item.title}</p>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </section>

      <section id="lokasi-section">
        <GlassCard deep className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-semibold text-[#F0F5F7]">Alamat & Akses Terdekat</h2>
              <p className="text-sm text-[#B8D0DE] leading-relaxed">{settings.address}</p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start gap-3 text-sm text-[#F0F5F7]/90">
                  <Train className="w-4 h-4 text-[#B8D0DE] mt-0.5 shrink-0" />
                  <span>6 menit berkendara ke Stasiun MRT Cipete Raya dan Halte TransJakarta</span>
                </div>
                <div className="flex items-start gap-3 text-sm text-[#F0F5F7]/90">
                  <MapPin className="w-4 h-4 text-[#B8D0DE] mt-0.5 shrink-0" />
                  <span>Akses jalan lebar 2 mobil, bebas banjir, lingkungan tenang 24 jam</span>
                </div>
              </div>

              <div className="pt-3">
                <TelegramButton
                  username={settings.telegramUsername}
                  label="Minta Share Location via Telegram"
                  prefillText={`Halo Admin ${settings.kosName}, boleh kirimkan titik lokasi Google Maps ${settings.kosName}?`}
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[20px] border border-white/25 bg-[#101820]/65 h-[320px] relative p-6 flex flex-col justify-between overflow-hidden">
                <div
                  className="absolute inset-0 opacity-30"
                  style={{
                    backgroundImage:
                      'radial-gradient(#B8D0DE 1px, transparent 1px), linear-gradient(to right, rgba(184,208,222,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(184,208,222,0.12) 1px, transparent 1px)',
                    backgroundSize: '28px 28px',
                  }}
                />
                <div className="relative z-10 flex items-center justify-between text-xs text-[#B8D0DE]">
                  <span>Kemang Timur · Jakarta Selatan</span>
                  <span className="tabular-nums">-6.2724° S, 106.8192° E</span>
                </div>

                <div className="relative z-10 self-center flex flex-col items-center">
                  <div className="w-14 h-14 rounded-full bg-[#7394AC] text-[#101820] flex items-center justify-center shadow-xl border-2 border-white">
                    <MapPin className="w-7 h-7" />
                  </div>
                  <div className="mt-2.5 px-4 py-1.5 rounded-full bg-[#101820]/90 border border-white/25 text-xs font-semibold text-[#F0F5F7]">
                    {settings.kosName}
                  </div>
                </div>

                <div className="relative z-10 grid grid-cols-3 gap-2 text-center text-[11px] text-[#B8D0DE]">
                  <div className="rounded-xl bg-white/8 py-2 px-2">MRT Cipete · 6 mnt</div>
                  <div className="rounded-xl bg-white/8 py-2 px-2">TB Simatupang · 8 mnt</div>
                  <div className="rounded-xl bg-white/8 py-2 px-2">Klinik 24 Jam · 3 mnt</div>
                </div>
              </div>
            </div>
          </div>
        </GlassCard>
      </section>

      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-[#101820]/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              aria-label="Tutup pratinjau"
              className="absolute -top-12 right-0 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxUrl}
              alt={`Pratinjau Galeri ${settings.kosName}`}
              className="w-full max-h-[80vh] object-contain rounded-[24px] border border-white/25"
            />
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import {
  Bath,
  BedDouble,
  Camera,
  Car,
  CheckCircle2,
  DoorClosed,
  Droplets,
  ExternalLink,
  Laptop,
  MapPin,
  ShieldCheck,
  Sparkles,
  Utensils,
  Wifi,
  Wind,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import {
  getGoogleMapsEmbedUrl,
  getGoogleMapsShareUrl,
  resolveAssetUrl,
} from '../../lib/supabaseClient';
import type { FacilityItem } from '../../types/kosku';
import { EmptyState, GlassButton, GlassCard, SafeImage, TelegramButton } from '../ui/GlassPrimitives';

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

      {facilities.length === 0 ? (
        <EmptyState
          title="Belum Ada Fasilitas Ditambahkan"
          description={`Daftar fasilitas ${settings.kosName} akan tampil di sini setelah ditambahkan oleh pengelola.`}
          actionLabel="Lihat Kamar"
          onAction={() => navigatePublic('kamar')}
        />
      ) : (
        <>
          {roomFacilities.length > 0 && (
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
          )}

          {commonFacilities.length > 0 && (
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
          )}
        </>
      )}
    </div>
  );
};

export const GalleryAndLocationPage: React.FC = () => {
  const { gallery, settings } = useKosku();
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20 space-y-16">
      {gallery.length > 0 && (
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
      )}

      <section id="lokasi-section">
        <GlassCard deep className="p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="text-2xl font-semibold text-[#F0F5F7]">Alamat & Akses Terdekat</h2>
              <p className="text-sm text-[#B8D0DE] leading-relaxed">{settings.address}</p>

              <div className="space-y-3 pt-2">
                {(settings.strategicHighlights?.length
                  ? settings.strategicHighlights
                  : [
                      '6 menit ke Stasiun MRT Cipete Raya',
                      '8 menit ke Kawasan Bisnis TB Simatupang',
                      '3 menit ke Minimarket, Klinik, & Kafe',
                    ]
                ).map((item, idx) => (
                  <div key={`${idx}-${item}`} className="flex items-start gap-3 text-sm text-[#F0F5F7]/90">
                    <CheckCircle2 className="w-4 h-4 text-[#6FCF97] mt-0.5 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 flex flex-wrap items-center gap-3">
                <a
                  href={getGoogleMapsShareUrl(settings)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7394AC] hover:bg-[#89A8BE] text-[#101820] font-semibold px-5 py-2.5 text-sm transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Buka di Google Maps</span>
                </a>
                <TelegramButton
                  username={settings.telegramUsername}
                  label="Minta Share Location via Telegram"
                  prefillText={`Halo Admin ${settings.kosName}, boleh kirimkan titik lokasi Google Maps ${settings.kosName}?`}
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-[20px] border border-white/25 bg-[#101820]/65 overflow-hidden flex flex-col">
                <div className="h-[320px] w-full relative">
                  <iframe
                    title={`Google Maps ${settings.kosName}`}
                    src={getGoogleMapsEmbedUrl(settings)}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 bg-[#101820]/85 border-t border-white/15 text-xs text-[#B8D0DE]">
                  <span>{settings.mapAccessLeft || 'Akses Mobil 2 Arah'}</span>
                  <span className="tabular-nums text-[#F0F5F7]/85 inline-flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#7394AC]" />
                    {settings.mapLat}, {settings.mapLng}
                  </span>
                  <span>{settings.mapAccessRight || 'Parkir Dalam Berpagar'}</span>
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
              src={resolveAssetUrl(lightboxUrl)}
              alt={`Pratinjau Galeri ${settings.kosName}`}
              className="w-full max-h-[80vh] object-contain rounded-[24px] border border-white/25"
            />
          </div>
        </div>
      )}
    </div>
  );
};

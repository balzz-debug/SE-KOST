import React, { useMemo, useState } from 'react';
import { ArrowLeft, CheckCircle2, Maximize2, ShieldAlert } from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { formatRupiah } from '../../lib/supabaseClient';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  SafeImage,
  StatusBadge,
  TelegramButton,
} from '../ui/GlassPrimitives';

export const RoomsCatalogPage: React.FC = () => {
  const { rooms, settings, navigatePublic, startBookingFlow } = useKosku();

  const [floorFilter, setFloorFilter] = useState<string>('all');
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [facilityFilter, setFacilityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const floors = useMemo(
    () => Array.from(new Set(rooms.map((r) => r.floor))).sort((a, b) => a - b),
    [rooms]
  );

  const facilityOptions = useMemo(() => {
    const all = new Set<string>();
    rooms.forEach((r) => r.facilities.forEach((f) => all.add(f)));
    return Array.from(all).sort();
  }, [rooms]);

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      if (floorFilter !== 'all' && room.floor !== Number(floorFilter)) return false;
      if (statusFilter !== 'all' && room.status !== statusFilter) return false;
      if (facilityFilter !== 'all' && !room.facilities.includes(facilityFilter)) return false;
      if (priceFilter === 'under-2m' && room.pricePerMonth >= 2000000) return false;
      if (priceFilter === '2m-2.5m' && (room.pricePerMonth < 2000000 || room.pricePerMonth > 2500000))
        return false;
      if (priceFilter === 'over-2.5m' && room.pricePerMonth <= 2500000) return false;
      return true;
    });
  }, [rooms, floorFilter, statusFilter, facilityFilter, priceFilter]);

  const groupedByFloor = useMemo(() => {
    const map = new Map<number, typeof filteredRooms>();
    filteredRooms.forEach((r) => {
      const list = map.get(r.floor) || [];
      list.push(r);
      map.set(r.floor, list);
    });
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredRooms]);

  const resetFilters = () => {
    setFloorFilter('all');
    setPriceFilter('all');
    setFacilityFilter('all');
    setStatusFilter('all');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-4xl font-semibold text-[#F0F5F7] tracking-tight">
          Daftar Kamar {settings.kosName}
        </h1>
        <p className="text-sm sm:text-base text-[#B8D0DE] mt-2">
          Pilih unit kamar berdasarkan lantai, rentang harga, fasilitas, dan status ketersediaan terbaru.
        </p>
      </div>

      {/* Glass Filter Bar */}
      <GlassCard deep className="p-5 mb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Lantai</label>
            <select
              value={floorFilter}
              onChange={(e) => setFloorFilter(e.target.value)}
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            >
              <option value="all" className="bg-[#101820]">Semua Lantai</option>
              {floors.map((fl) => (
                <option key={fl} value={String(fl)} className="bg-[#101820]">
                  Lantai {fl}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Rentang Harga</label>
            <select
              value={priceFilter}
              onChange={(e) => setPriceFilter(e.target.value)}
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            >
              <option value="all" className="bg-[#101820]">Semua Harga</option>
              <option value="under-2m" className="bg-[#101820]">Di bawah Rp 2.000.000</option>
              <option value="2m-2.5m" className="bg-[#101820]">Rp 2.000.000 – Rp 2.500.000</option>
              <option value="over-2.5m" className="bg-[#101820]">Di atas Rp 2.500.000</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Fasilitas</label>
            <select
              value={facilityFilter}
              onChange={(e) => setFacilityFilter(e.target.value)}
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            >
              <option value="all" className="bg-[#101820]">Semua Fasilitas</option>
              {facilityOptions.map((fac) => (
                <option key={fac} value={fac} className="bg-[#101820]">
                  {fac}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Status Kamar</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            >
              <option value="all" className="bg-[#101820]">Semua Status</option>
              <option value="Tersedia" className="bg-[#101820]">Tersedia</option>
              <option value="Ditahan" className="bg-[#101820]">Ditahan (Menunggu QRIS)</option>
              <option value="Terisi" className="bg-[#101820]">Terisi</option>
              <option value="Perbaikan" className="bg-[#101820]">Perbaikan</option>
            </select>
          </div>
        </div>
      </GlassCard>

      {/* Grouped Floors */}
      {groupedByFloor.length === 0 ? (
        <EmptyState
          title="Tidak Ada Kamar yang Cocok"
          description="Coba ubah kombinasi filter lantai, harga, atau fasilitas untuk melihat kamar yang tersedia."
          actionLabel="Reset Filter"
          onAction={resetFilters}
        />
      ) : (
        <div className="space-y-12">
          {groupedByFloor.map(([floorNumber, floorRooms]) => (
            <section key={floorNumber}>
              <div className="flex items-center justify-between border-b border-white/20 pb-3 mb-6">
                <h2 className="text-xl sm:text-2xl font-semibold text-[#F0F5F7]">
                  Lantai {floorNumber}
                </h2>
                <span className="text-xs text-[#B8D0DE] tabular-nums">
                  {floorRooms.filter((r) => r.status === 'Tersedia').length} dari {floorRooms.length} unit tersedia
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {floorRooms.map((room) => {
                  const isAvailable = room.status === 'Tersedia';
                  return (
                    <GlassCard
                      key={room.id}
                      deep
                      interactive={isAvailable}
                      className={`overflow-hidden flex flex-col transition-opacity ${
                        !isAvailable ? 'opacity-60' : ''
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => navigatePublic('detail-kamar', room.id)}
                        className="relative h-52 w-full overflow-hidden text-left cursor-pointer"
                      >
                        <SafeImage
                          src={room.photoUrl}
                          alt={`Kamar ${room.roomNumber} ${room.name}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#101820]/80 via-transparent to-transparent" />
                        <div className="absolute top-3.5 right-3.5">
                          <StatusBadge status={room.status} />
                        </div>
                        <div className="absolute bottom-3.5 left-4 right-4 flex items-center justify-between text-xs text-[#F0F5F7]">
                          <span className="font-semibold">Kamar {room.roomNumber}</span>
                          <span className="text-[#B8D0DE]">{room.sizeSqm} m²</span>
                        </div>
                      </button>

                      <div className="p-5 flex-1 flex flex-col">
                        <button
                          type="button"
                          onClick={() => navigatePublic('detail-kamar', room.id)}
                          className="text-lg font-semibold text-[#F0F5F7] hover:text-[#B8D0DE] text-left cursor-pointer mb-1.5"
                        >
                          {room.name}
                        </button>
                        <p className="text-xs text-[#B8D0DE] mb-4 line-clamp-2">
                          {room.facilities.join(' · ')}
                        </p>

                        <div className="mt-auto pt-4 border-t border-white/15 flex items-center justify-between gap-2">
                          <div>
                            <span className="text-lg font-semibold text-[#F0F5F7] tabular-nums">
                              {formatRupiah(room.pricePerMonth)}
                            </span>
                            <span className="text-xs text-[#B8D0DE]"> / bln</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <GlassButton
                              variant="glass"
                              size="sm"
                              onClick={() => navigatePublic('detail-kamar', room.id)}
                            >
                              Detail
                            </GlassButton>
                            <GlassButton
                              variant="primary"
                              size="sm"
                              disabled={!isAvailable}
                              onClick={() => startBookingFlow(room.id)}
                            >
                              {isAvailable ? 'Pesan Kamar' : room.status}
                            </GlassButton>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export const RoomDetailPage: React.FC = () => {
  const { rooms, selectedRoomId, navigatePublic, startBookingFlow, settings } = useKosku();
  const room = rooms.find((r) => r.id === selectedRoomId) || rooms[0];
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  if (!room) {
    return (
      <div className="max-w-[1200px] mx-auto px-4 pt-32 pb-20">
        <EmptyState
          title="Kamar Tidak Ditemukan"
          description="Unit kamar yang Anda cari tidak tersedia."
          actionLabel="Kembali ke Daftar Kamar"
          onAction={() => navigatePublic('kamar')}
        />
      </div>
    );
  }

  const photos = room.galleryUrls?.length ? room.galleryUrls : [room.photoUrl];
  const activePhoto = photos[activePhotoIdx] || room.photoUrl;
  const isAvailable = room.status === 'Tersedia';

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-20">
      <button
        type="button"
        onClick={() => navigatePublic('kamar')}
        className="inline-flex items-center gap-2 text-sm font-medium text-[#B8D0DE] hover:text-[#F0F5F7] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Daftar Kamar</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Photo Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <GlassCard deep className="p-2.5 overflow-hidden">
            <div className="h-[320px] sm:h-[420px] rounded-[18px] overflow-hidden">
              <SafeImage
                src={activePhoto}
                alt={`Foto Kamar ${room.roomNumber}`}
                className="w-full h-full object-cover"
              />
            </div>
          </GlassCard>

          <div className="grid grid-cols-3 gap-3">
            {photos.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIdx(idx)}
                className={`h-24 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                  idx === activePhotoIdx
                    ? 'border-[#B8D0DE] scale-[0.99]'
                    : 'border-white/20 opacity-70 hover:opacity-100'
                }`}
              >
                <SafeImage src={url} alt={`Galeri ${idx + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Specs & Booking Card */}
        <div className="lg:col-span-5 space-y-6">
          <GlassCard deep className="p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 mb-3">
              <span className="text-xs font-medium text-[#B8D0DE]">
                Kamar {room.roomNumber} · Lantai {room.floor}
              </span>
              <StatusBadge status={room.status} />
            </div>

            <h1 className="text-2xl sm:text-3xl font-semibold text-[#F0F5F7] mb-3">
              {room.name}
            </h1>
            <p className="text-sm text-[#B8D0DE] leading-relaxed mb-6">{room.description}</p>

            <div className="grid grid-cols-2 gap-4 py-4 border-y border-white/15 mb-6">
              <div>
                <p className="text-xs text-[#B8D0DE]">Harga Sewa</p>
                <p className="text-xl font-semibold text-[#F0F5F7] tabular-nums mt-0.5">
                  {formatRupiah(room.pricePerMonth)}
                  <span className="text-xs font-normal text-[#B8D0DE]"> / bln</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#B8D0DE]">Deposit Keamanan</p>
                <p className="text-xl font-semibold text-[#F0F5F7] tabular-nums mt-0.5">
                  {room.deposit > 0 ? formatRupiah(room.deposit) : 'Tanpa Deposit'}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#B8D0DE]">Ukuran Kamar</p>
                <p className="text-sm font-semibold text-[#F0F5F7] inline-flex items-center gap-1.5 mt-1 tabular-nums">
                  <Maximize2 className="w-3.5 h-3.5 text-[#B8D0DE]" />
                  <span>{room.sizeSqm} m²</span>
                </p>
              </div>
              <div>
                <p className="text-xs text-[#B8D0DE]">Metode Bayar</p>
                <p className="text-sm font-semibold text-[#F0F5F7] mt-1">QRIS Instan</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <GlassButton
                variant="primary"
                size="lg"
                disabled={!isAvailable}
                onClick={() => startBookingFlow(room.id)}
                className="flex-1"
              >
                {isAvailable ? 'Pesan Kamar' : `Kamar ${room.status}`}
              </GlassButton>
              <TelegramButton
                username={settings.telegramUsername}
                label="Tanya via Telegram"
                size="lg"
                prefillText={`Halo Admin ${settings.kosName}, saya ingin bertanya tentang Kamar ${room.roomNumber} (${room.name}).`}
              />
            </div>
          </GlassCard>

          <GlassCard deep className="p-6">
            <h2 className="text-base font-semibold text-[#F0F5F7] mb-3.5">Fasilitas Kamar</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {room.facilities.map((fac) => (
                <div key={fac} className="flex items-center gap-2 text-sm text-[#F0F5F7]/90">
                  <CheckCircle2 className="w-4 h-4 text-[#6FCF97] shrink-0" />
                  <span>{fac}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard deep className="p-6">
            <h2 className="text-base font-semibold text-[#F0F5F7] mb-3.5">Aturan Kos</h2>
            <ul className="space-y-2.5">
              {room.rules.map((rule) => (
                <li key={rule} className="flex items-start gap-2.5 text-sm text-[#B8D0DE]">
                  <ShieldAlert className="w-4 h-4 text-[#7394AC] shrink-0 mt-0.5" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </GlassCard>
        </div>
      </div>
    </div>
  );
};

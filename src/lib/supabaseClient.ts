import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { PaymentTransaction } from '../types/kosku';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) as string | undefined;

export const isSupabaseConfigured = (): boolean => {
  return Boolean(
    supabaseUrl &&
      supabaseAnonKey &&
      supabaseUrl.startsWith('https://') &&
      supabaseAnonKey.length > 20
  );
};

let cachedClient: SupabaseClient | null = null;

export const getSupabaseClient = (): SupabaseClient | null => {
  if (!isSupabaseConfigured()) return null;
  if (!cachedClient && supabaseUrl && supabaseAnonKey) {
    cachedClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return cachedClient;
};

export const resolveAssetUrl = (url: string): string => {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:') ||
    url.startsWith('blob:') ||
    url.startsWith('//')
  ) {
    return url;
  }
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const cleanPath = url.replace(/^\/+/, '');
  if (base && url.startsWith(`${base}/`)) {
    return url;
  }
  return `${base}/${cleanPath}`;
};

export const readImageFileAsDataUrl = (
  file: File,
  maxDimension = 1280,
  quality = 0.82
): Promise<string> => {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File harus berupa gambar (JPG, PNG, atau WebP).'));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error('Ukuran file maksimal 10 MB.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('File gambar kosong.'));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(rawDataUrl);
      img.onload = () => {
        try {
          const { width, height } = img;
          const scale = Math.min(1, maxDimension / Math.max(width, height));
          const targetW = Math.max(1, Math.round(width * scale));
          const targetH = Math.max(1, Math.round(height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, targetW, targetH);
          const outputType = file.type === 'image/png' && file.size < 450 * 1024 ? 'image/png' : 'image/jpeg';
          const compressed = canvas.toDataURL(outputType, quality);
          resolve(compressed || rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };
      img.src = rawDataUrl;
    };
    reader.readAsDataURL(file);
  });
};

export const parseGoogleMapsCoords = (raw: string): { lat: string; lng: string } | null => {
  const input = raw.trim();
  if (!input) return null;
  const patterns = [
    /@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /[?&]q=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i,
    /[?&]ll=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/i,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/,
  ];
  for (const regex of patterns) {
    const match = input.match(regex);
    if (match) {
      const lat = Number(match[1]);
      const lng = Number(match[2]);
      if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
        return { lat: lat.toFixed(6), lng: lng.toFixed(6) };
      }
    }
  }
  return null;
};

export const getSafeExternalUrl = (url: string): string => {
  const trimmed = (url || '').trim();
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
};

export const getGoogleMapsEmbedUrl = (params: {
  mapLat?: string;
  mapLng?: string;
  address?: string;
}): string => {
  const lat = Number(params.mapLat);
  const lng = Number(params.mapLng);
  if (
    params.mapLat &&
    params.mapLng &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  ) {
    return `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  }
  const q = encodeURIComponent(params.address || 'Jakarta Selatan');
  return `https://maps.google.com/maps?q=${q}&z=15&output=embed`;
};

export const getGoogleMapsShareUrl = (params: {
  googleMapsUrl?: string;
  mapLat?: string;
  mapLng?: string;
  address?: string;
}): string => {
  const safeCustom = getSafeExternalUrl(params.googleMapsUrl || '');
  if (safeCustom) return safeCustom;
  const lat = Number(params.mapLat);
  const lng = Number(params.mapLng);
  if (
    params.mapLat &&
    params.mapLng &&
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    Math.abs(lat) <= 90 &&
    Math.abs(lng) <= 180
  ) {
    return `https://www.google.com/maps?q=${lat},${lng}`;
  }
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    params.address || 'SE KOST'
  )}`;
};

export const formatRupiah = (amount: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatDateID = (isoString: string): string => {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
};

export const formatDateTimeID = (isoString: string): string => {
  if (!isoString) return '-';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const buildQrisPayload = (
  merchantName: string,
  orderCode: string,
  amount: number
): string => {
  const cleanMerchant = merchantName.replace(/[^A-Za-z0-9 ]/g, '').slice(0, 22) || 'SE KOST';
  const amountStr = String(Math.max(1000, Math.round(amount)));
  return `00020101021226580014ID.CO.QRIS.WWW01189360091400000000010303UMI52047011530336054${String(
    amountStr.length
  ).padStart(2, '0')}${amountStr}5802ID59${String(cleanMerchant.length).padStart(
    2,
    '0'
  )}${cleanMerchant}62180114${orderCode}6304KOSK`;
};

export const downloadReceiptCanvas = (tx: PaymentTransaction, kosName: string): void => {
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  canvas.height = 1120;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(900, 0, 0, 1120);
  grad.addColorStop(0, '#101820');
  grad.addColorStop(0.55, '#354B60');
  grad.addColorStop(1, '#7394AC');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 900, 1120);

  // Inner frosted card
  ctx.fillStyle = 'rgba(240, 245, 247, 0.96)';
  ctx.beginPath();
  ctx.roundRect(64, 64, 772, 992, 28);
  ctx.fill();

  ctx.fillStyle = '#101820';
  ctx.font = 'bold 34px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(kosName, 112, 148);

  ctx.fillStyle = '#354B60';
  ctx.font = '500 20px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('BUKTI PEMBAYARAN RESMI (QRIS)', 112, 186);

  // Divider
  ctx.strokeStyle = 'rgba(53, 75, 96, 0.2)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(112, 224);
  ctx.lineTo(788, 224);
  ctx.stroke();

  // Status badge box
  ctx.fillStyle = tx.status === 'Lunas' ? '#E7F7EE' : '#FDECEC';
  ctx.beginPath();
  ctx.roundRect(112, 256, 230, 44, 22);
  ctx.fill();
  ctx.fillStyle = tx.status === 'Lunas' ? '#1E7E48' : '#B83A3A';
  ctx.font = 'bold 18px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(`STATUS: ${tx.status.toUpperCase()}`, 136, 284);

  const rows: [string, string][] = [
    ['Kode Transaksi', tx.paymentCode],
    ['Kode Pesanan / Tagihan', tx.orderCode],
    ['Nama Pemesan', tx.userName],
    ['Kamar', `Kamar ${tx.roomNumber} · ${tx.roomName} (Lantai ${tx.floor})`],
    ['Metode Pembayaran', `${tx.method} (Instan)`],
    ['Waktu Pembayaran', formatDateTimeID(tx.paidAt || tx.createdAt)],
    ['Verifikasi', tx.verifiedBy === 'admin_manual' ? 'Verifikasi Admin SE KOST' : 'Sistem QRIS Otomatis'],
  ];

  let y = 356;
  rows.forEach(([label, val]) => {
    ctx.fillStyle = '#5B7083';
    ctx.font = '500 19px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(label, 112, y);
    ctx.fillStyle = '#101820';
    ctx.font = '600 20px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText(val, 112, y + 30);
    y += 82;
  });

  // Total box
  ctx.fillStyle = '#101820';
  ctx.beginPath();
  ctx.roundRect(112, 926, 676, 92, 20);
  ctx.fill();

  ctx.fillStyle = '#B8D0DE';
  ctx.font = '500 18px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('TOTAL NOMINAL DIBAYAR', 144, 962);

  ctx.fillStyle = '#F0F5F7';
  ctx.font = 'bold 34px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText(formatRupiah(tx.amount), 144, 1002);

  const link = document.createElement('a');
  link.download = `Bukti-${tx.paymentCode}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};

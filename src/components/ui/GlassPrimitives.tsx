import React from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Minus,
  Plus,
  Send,
  X,
  XCircle,
} from 'lucide-react';
import type { ToastMessage } from '../../types/kosku';
import { resolveAssetUrl } from '../../lib/supabaseClient';

export const AmbientBackdrop: React.FC = () => (
  <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
    <div
      className="absolute -top-32 right-[-10%] h-[520px] w-[520px] rounded-full opacity-35 blur-[120px]"
      style={{ background: '#7394AC' }}
    />
    <div
      className="absolute top-[38%] left-[-12%] h-[560px] w-[560px] rounded-full opacity-30 blur-[130px]"
      style={{ background: '#B8D0DE' }}
    />
    <div
      className="absolute -bottom-36 right-[18%] h-[460px] w-[460px] rounded-full opacity-25 blur-[110px]"
      style={{ background: '#7394AC' }}
    />
  </div>
);

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  deep?: boolean;
  interactive?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  deep = false,
  interactive = false,
  ...props
}) => (
  <div
    className={`rounded-[24px] ${deep ? 'glass-surface-deep' : 'glass-surface'} ${
      interactive ? 'glass-card-interactive' : ''
    } ${className}`}
    {...props}
  >
    {children}
  </div>
);

type ButtonVariant = 'primary' | 'glass' | 'danger' | 'telegram' | 'ghost';

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
}

export const GlassButton: React.FC<GlassButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  ...props
}) => {
  const sizeClass =
    size === 'sm'
      ? 'px-4 py-2 text-xs min-h-[38px]'
      : size === 'lg'
        ? 'px-7 py-3.5 text-sm min-h-[48px]'
        : 'px-5 py-2.5 text-sm min-h-[44px]';

  const variantClass =
    variant === 'primary'
      ? 'bg-[#7394AC] hover:bg-[#84A5BD] text-[#101820] font-semibold border border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_rgba(16,24,32,0.28)]'
      : variant === 'danger'
        ? 'bg-[#EB7A7A]/25 hover:bg-[#EB7A7A]/38 text-[#F0F5F7] font-medium border border-[#EB7A7A]/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]'
        : variant === 'telegram'
          ? 'bg-[#2AABEE] hover:bg-[#3CB7F5] text-white font-semibold border border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_rgba(16,24,32,0.25)]'
          : variant === 'ghost'
            ? 'bg-transparent hover:bg-white/10 text-[#F0F5F7] font-medium border border-transparent'
            : 'bg-white/14 hover:bg-white/22 text-[#F0F5F7] font-medium border border-white/30 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_10px_24px_rgba(16,24,32,0.2)]';

  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-full whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D0DE] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 hover:-translate-y-[1px] active:translate-y-0 ${sizeClass} ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const TelegramButton: React.FC<{
  username: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  prefillText?: string;
}> = ({ username, label = 'Chat via Telegram', size = 'md', className = '', prefillText }) => {
  const cleanUser = username.replace(/^@/, '') || 'muhammad';
  const href = prefillText
    ? `https://t.me/${cleanUser}?text=${encodeURIComponent(prefillText)}`
    : `https://t.me/${cleanUser}`;

  const sizeClass =
    size === 'sm'
      ? 'px-4 py-2 text-xs min-h-[38px]'
      : size === 'lg'
        ? 'px-7 py-3.5 text-sm min-h-[48px]'
        : 'px-5 py-2.5 text-sm min-h-[44px]';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#2AABEE] hover:bg-[#3CB7F5] text-white font-semibold border border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_rgba(16,24,32,0.25)] whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-[1px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8D0DE] ${sizeClass} ${className}`}
    >
      <Send className="w-4 h-4 -rotate-6" />
      <span>{label}</span>
    </a>
  );
};

export const StatusBadge: React.FC<{
  status: string;
  pulse?: boolean;
  className?: string;
}> = ({ status, pulse = false, className = '' }) => {
  const normalized = status.toLowerCase();
  const isSuccess =
    normalized === 'tersedia' ||
    normalized === 'lunas' ||
    normalized === 'disetujui' ||
    normalized === 'aktif' ||
    normalized === 'berhasil' ||
    normalized.includes('terhubung');
  const isWarning =
    normalized === 'ditahan' ||
    normalized === 'perbaikan' ||
    normalized.includes('menunggu') ||
    normalized === 'belum bayar' ||
    normalized.includes('pratinjau');

  const styleClass = isSuccess
    ? 'bg-[#6FCF97]/20 text-[#6FCF97] border-[#6FCF97]/45'
    : isWarning
      ? 'bg-[#F2C94C]/20 text-[#F2C94C] border-[#F2C94C]/45'
      : 'bg-[#EB7A7A]/20 text-[#EB7A7A] border-[#EB7A7A]/45';

  const Icon = isSuccess ? CheckCircle2 : isWarning ? Clock : XCircle;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border whitespace-nowrap shrink-0 ${styleClass} ${
        pulse ? 'animate-pulse' : ''
      } ${className}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
};

export const NumberStepper: React.FC<{
  value: number;
  min?: number;
  max?: number;
  unitLabel?: string;
  onChange: (next: number) => void;
}> = ({ value, min = 1, max = 24, unitLabel = 'Bulan', onChange }) => (
  <div className="inline-flex items-center gap-2 glass-input px-2 py-1.5">
    <button
      type="button"
      onClick={() => onChange(Math.max(min, value - 1))}
      disabled={value <= min}
      aria-label="Kurangi"
      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#F0F5F7] disabled:opacity-35 transition-colors cursor-pointer"
    >
      <Minus className="w-4 h-4" />
    </button>
    <span className="min-w-[84px] text-center text-sm font-semibold tabular-nums text-[#F0F5F7]">
      {value} {unitLabel}
    </span>
    <button
      type="button"
      onClick={() => onChange(Math.min(max, value + 1))}
      disabled={value >= max}
      aria-label="Tambah"
      className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#F0F5F7] disabled:opacity-35 transition-colors cursor-pointer"
    >
      <Plus className="w-4 h-4" />
    </button>
  </div>
);

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
}> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = React.useState(false);
  const resolvedSrc = resolveAssetUrl(src);

  React.useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#354B60] to-[#101820] text-[#B8D0DE] p-4 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 mb-2 opacity-70" />
        <span className="text-xs font-medium text-[#F0F5F7]/80 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const Pagination: React.FC<{
  currentPage: number;
  totalPages: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}> = ({ currentPage, totalPages, totalItems, onPageChange }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15 text-xs text-[#B8D0DE]">
      <span className="tabular-nums">
        Halaman {currentPage} dari {totalPages} · {totalItems} data
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#F0F5F7] disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Sebelumnya</span>
        </button>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[#F0F5F7] disabled:opacity-40 cursor-pointer"
        >
          <span>Berikutnya</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <GlassCard deep className="p-10 text-center flex flex-col items-center justify-center">
    <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/25 flex items-center justify-center mb-4 text-[#B8D0DE]">
      <Building2 className="w-7 h-7" />
    </div>
    <h3 className="text-lg font-semibold text-[#F0F5F7] mb-1.5">{title}</h3>
    <p className="text-sm text-[#B8D0DE] max-w-md mb-5">{description}</p>
    {actionLabel && onAction && (
      <GlassButton variant="primary" size="md" onClick={onAction}>
        {actionLabel}
      </GlassButton>
    )}
  </GlassCard>
);

export const SkeletonRow: React.FC<{ cols?: number }> = ({ cols = 5 }) => (
  <tr className="border-b border-white/10 animate-pulse">
    {Array.from({ length: cols }).map((_, idx) => (
      <td key={idx} className="py-3.5 px-4">
        <div className="h-4 rounded-lg bg-white/12 w-full max-w-[140px]" />
      </td>
    ))}
  </tr>
);

export const ConfirmModal: React.FC<{
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'primary' | 'danger';
  onConfirm: () => void;
  onCancel: () => void;
}> = ({
  open,
  title,
  description,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  variant = 'primary',
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101820]/70 backdrop-blur-md">
      <GlassCard deep className="w-full max-w-md p-6">
        <h3 className="text-lg font-semibold text-[#F0F5F7] mb-2">{title}</h3>
        <p className="text-sm text-[#B8D0DE] leading-relaxed mb-6">{description}</p>
        <div className="flex items-center justify-end gap-3">
          <GlassButton variant="glass" size="sm" onClick={onCancel}>
            {cancelLabel}
          </GlassButton>
          <GlassButton variant={variant} size="sm" onClick={onConfirm}>
            {confirmLabel}
          </GlassButton>
        </div>
      </GlassCard>
    </div>
  );
};

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const iconColor =
          t.type === 'success'
            ? 'text-[#6FCF97]'
            : t.type === 'warning'
              ? 'text-[#F2C94C]'
              : t.type === 'error'
                ? 'text-[#EB7A7A]'
                : 'text-[#B8D0DE]';
        const Icon =
          t.type === 'success'
            ? CheckCircle2
            : t.type === 'warning' || t.type === 'error'
              ? AlertCircle
              : Clock;
        return (
          <div
            key={t.id}
            className="pointer-events-auto glass-surface-deep rounded-2xl p-4 flex items-start gap-3 transition-all duration-200"
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#F0F5F7]">{t.title}</p>
              {t.description && (
                <p className="text-xs text-[#B8D0DE] mt-0.5 leading-relaxed">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              aria-label="Tutup notifikasi"
              className="text-[#B8D0DE] hover:text-[#F0F5F7] p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};

import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, MessageSquareText, RotateCcw, Send, X } from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { GlassButton, GlassCard } from '../ui/GlassPrimitives';

export type TelegramTemplateTab = 'pengalaman' | 'keluhan';

interface TelegramMessageModalProps {
  open: boolean;
  initialTab?: TelegramTemplateTab;
  onClose: () => void;
}

export const TelegramMessageModal: React.FC<TelegramMessageModalProps> = ({
  open,
  initialTab = 'pengalaman',
  onClose,
}) => {
  const { settings, currentUser, addToast } = useKosku();
  const [tab, setTab] = useState<TelegramTemplateTab>(initialTab);
  const [name, setName] = useState('');
  const [info, setInfo] = useState('');
  const [experience, setExperience] = useState('');
  const [suggestion, setSuggestion] = useState('');
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setCustomMessage(null);
      setCopied(false);
      if (currentUser?.fullName && !name) {
        setName(currentUser.fullName);
      }
    }
  }, [open, initialTab, currentUser?.fullName, name]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const generatedMessage = useMemo(() => {
    const cleanName = name.trim() || '[Nama Anda]';
    const cleanInfo = info.trim() || '[Kamar / Lantai / Profesi]';

    if (tab === 'pengalaman') {
      const cleanExp = experience.trim() || '[Tulis pengalaman Anda tinggal di sini]';
      const lines = [
        `Halo Admin ${settings.kosName}, saya ingin berbagi pengalaman:`,
        '',
        `Nama: ${cleanName}`,
        `Info Penghuni: ${cleanInfo}`,
        `Bagaimana pengalaman Anda: ${cleanExp}`,
      ];
      if (suggestion.trim()) {
        lines.push(`Kesan / Saran: ${suggestion.trim()}`);
      }
      return lines.join('\n');
    }

    const cleanIssue = experience.trim() || '[Tulis pertanyaan atau keluhan Anda di sini]';
    return [
      `Halo Admin ${settings.kosName}, saya ingin menyampaikan pesan/keluhan:`,
      '',
      `Nama: ${cleanName}`,
      `Nomor Kamar: ${info.trim() || '[Nomor Kamar]'}`,
      `Pesan / Kendala: ${cleanIssue}`,
    ].join('\n');
  }, [tab, name, info, experience, suggestion, settings.kosName]);

  if (!open) return null;

  const finalMessage = customMessage ?? generatedMessage;
  const cleanUser = settings.telegramUsername.replace(/^@/, '') || 'muhammad';
  const telegramHref = `https://t.me/${cleanUser}?text=${encodeURIComponent(finalMessage)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(finalMessage);
      setCopied(true);
      addToast({
        type: 'success',
        title: 'Template Pesan Disalin',
        description: 'Anda dapat langsung menempelkan pesan ini ke Telegram admin.',
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      addToast({
        type: 'warning',
        title: 'Gagal Menyalin Otomatis',
        description: 'Silakan blok dan salin teks langsung dari kotak template pesan.',
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101820]/75 backdrop-blur-md"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="telegram-template-title"
    >
      <GlassCard deep className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-7 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#2AABEE]/20 border border-[#2AABEE]/40 flex items-center justify-center text-[#2AABEE] shrink-0">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="telegram-template-title"
                className="text-lg sm:text-xl font-semibold text-[#F0F5F7]"
              >
                {tab === 'pengalaman'
                  ? `Bagikan Pengalaman di ${settings.kosName}`
                  : `Kirim Pesan ke Admin ${settings.kosName}`}
              </h2>
              <p className="text-xs text-[#B8D0DE] mt-0.5">
                Isi template di bawah ini langsung dari website sebelum mengirim ke Telegram @{cleanUser}.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela pesan"
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-[#B8D0DE] hover:text-[#F0F5F7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 rounded-full bg-white/8 border border-white/15">
          <button
            type="button"
            onClick={() => {
              setTab('pengalaman');
              setCustomMessage(null);
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === 'pengalaman'
                ? 'bg-[#7394AC] text-[#101820] font-semibold'
                : 'text-[#B8D0DE] hover:text-[#F0F5F7]'
            }`}
          >
            Pengalaman Penghuni
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('keluhan');
              setCustomMessage(null);
            }}
            className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
              tab === 'keluhan'
                ? 'bg-[#7394AC] text-[#101820] font-semibold'
                : 'text-[#B8D0DE] hover:text-[#F0F5F7]'
            }`}
          >
            Pesan / Keluhan
          </button>
        </div>

        {/* Structured Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
              Nama Anda
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Nadia Kusuma"
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
              {tab === 'pengalaman' ? 'Kamar / Lantai / Profesi (Opsional)' : 'Nomor Kamar (Opsional)'}
            </label>
            <input
              type="text"
              value={info}
              onChange={(e) => setInfo(e.target.value)}
              placeholder={
                tab === 'pengalaman'
                  ? 'Contoh: Penghuni Lantai 2 · Desainer'
                  : 'Contoh: Kamar 201'
              }
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
            {tab === 'pengalaman'
              ? `Bagaimana pengalaman Anda selama tinggal di ${settings.kosName}?`
              : 'Tuliskan pesan, pertanyaan, atau keluhan Anda'}
          </label>
          <textarea
            rows={3}
            value={experience}
            onChange={(e) => setExperience(e.target.value)}
            placeholder={
              tab === 'pengalaman'
                ? 'Contoh: Kamarnya bersih dan tenang, WiFi cepat untuk kerja, serta admin cepat membantu kalau ada kebutuhan.'
                : 'Contoh: Mohon bantu pengecekan AC di kamar karena kurang dingin sejak tadi malam.'
            }
            className="w-full glass-input px-3.5 py-2.5 text-sm resize-none"
          />
        </div>

        {tab === 'pengalaman' && (
          <div>
            <label className="block text-xs font-medium text-[#B8D0DE] mb-1">
              Kesan / Saran Tambahan (Opsional)
            </label>
            <input
              type="text"
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              placeholder="Contoh: Area coworking nyaman, semoga terus dipertahankan."
              className="w-full glass-input px-3.5 py-2.5 text-sm"
            />
          </div>
        )}

        {/* Live Editable Template Preview */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-medium text-[#F0F5F7]">
              Preview Template Pesan Siap Kirim
            </label>
            {customMessage !== null && (
              <button
                type="button"
                onClick={() => setCustomMessage(null)}
                className="inline-flex items-center gap-1 text-[11px] text-[#B8D0DE] hover:text-[#F0F5F7] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Ikuti isian otomatis</span>
              </button>
            )}
          </div>
          <textarea
            rows={5}
            value={finalMessage}
            onChange={(e) => setCustomMessage(e.target.value)}
            className="w-full rounded-2xl bg-[#101820]/75 border border-white/20 px-4 py-3 text-xs sm:text-sm text-[#F0F5F7] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#7394AC]"
          />
          <p className="text-[11px] text-[#B8D0DE] leading-relaxed">
            {tab === 'pengalaman'
              ? 'Pesan akan langsung terisi saat Telegram dibuka. Admin akan membacanya dan dapat menampilkannya pada bagian Pengalaman Penghuni.'
              : 'Pesan akan langsung terisi saat Telegram dibuka sehingga Anda tinggal menekan tombol kirim.'}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
          <GlassButton type="button" variant="glass" size="md" onClick={handleCopy}>
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#6FCF97]" />
                <span>Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Salin Pesan</span>
              </>
            )}
          </GlassButton>
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#2AABEE] hover:bg-[#3CB7F5] text-white font-semibold border border-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_12px_28px_rgba(16,24,32,0.25)] px-6 py-2.5 min-h-[44px] text-sm whitespace-nowrap shrink-0 transition-all duration-150 hover:-translate-y-[1px]"
          >
            <Send className="w-4 h-4 -rotate-6" />
            <span>Kirim ke Telegram Admin</span>
          </a>
        </div>
      </GlassCard>
    </div>
  );
};

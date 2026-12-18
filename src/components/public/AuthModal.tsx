import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Mail, RefreshCw, ShieldCheck, UserCheck, X } from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import { GlassButton, GlassCard } from '../ui/GlassPrimitives';

export const AuthModal: React.FC = () => {
  const {
    authModalOpen,
    authModalMode,
    closeAuthModal,
    loginWithEmail,
    registerCustomer,
    resendVerificationEmail,
    sendPasswordReset,
    quickDemoLogin,
    supabaseConnected,
    pendingBookingRoomId,
  } = useKosku();

  const [tab, setTab] = useState<'login' | 'register' | 'verify' | 'reset'>(authModalMode);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [canResendVerification, setCanResendVerification] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setTab(authModalMode);
    setErrorMsg(null);
    setInfoMsg(null);
    setCanResendVerification(false);
  }, [authModalMode, authModalOpen]);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    setInfoMsg(null);
    setCanResendVerification(false);
    try {
      if (tab === 'login') {
        const res = await loginWithEmail(email, password);
        if (!res.ok) {
          setErrorMsg(res.errorMessage || 'Email atau kata sandi tidak sesuai.');
          if (res.needsEmailVerification) {
            setCanResendVerification(true);
          }
        }
      } else if (tab === 'register') {
        const res = await registerCustomer(fullName, email, phone, password);
        if (!res.ok) {
          setErrorMsg(res.errorMessage || 'Pendaftaran gagal.');
        } else if (res.needsEmailVerification) {
          setTab('verify');
        }
      } else if (tab === 'reset') {
        const res = await sendPasswordReset(email);
        if (!res.ok) {
          setErrorMsg(res.errorMessage || 'Gagal mengirim tautan reset kata sandi.');
        } else {
          setInfoMsg(`Tautan pengaturan ulang kata sandi telah dikirim ke ${email.trim().toLowerCase()}.`);
        }
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await resendVerificationEmail(email);
      if (res.ok) {
        setInfoMsg(`Email verifikasi baru telah dikirim ke ${email.trim().toLowerCase()}.`);
      } else if (res.errorMessage) {
        setErrorMsg(res.errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#101820]/75 backdrop-blur-md">
      <GlassCard deep className="w-full max-w-md p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Tutup"
          className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-[#B8D0DE] hover:text-[#F0F5F7] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-[#F0F5F7]">
            {tab === 'login'
              ? 'Masuk ke SE KOST'
              : tab === 'register'
                ? 'Daftar Akun Penghuni'
                : tab === 'verify'
                  ? 'Verifikasi Email Anda'
                  : 'Atur Ulang Kata Sandi'}
          </h2>
          <p className="text-sm text-[#B8D0DE] mt-1">
            {tab === 'verify'
              ? 'Pendaftaran berhasil, tinggal satu langkah aktivasi.'
              : tab === 'reset'
                ? 'Masukkan email terdaftar untuk menerima tautan reset sandi.'
                : pendingBookingRoomId
                  ? 'Masuk untuk melanjutkan pemesanan kamar pilihan Anda.'
                  : 'Kelola pesanan kamar, tagihan bulanan, dan bukti QRIS.'}
          </p>
        </div>

        {(tab === 'login' || tab === 'register') && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-full bg-white/10 border border-white/20 mb-6">
            <button
              type="button"
              onClick={() => {
                setTab('login');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'login' ? 'bg-[#7394AC] text-[#101820]' : 'text-[#F0F5F7]/80 hover:text-[#F0F5F7]'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                tab === 'register' ? 'bg-[#7394AC] text-[#101820]' : 'text-[#F0F5F7]/80 hover:text-[#F0F5F7]'
              }`}
            >
              Daftar Baru
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 rounded-2xl border border-[#EB7A7A]/50 bg-[#EB7A7A]/15 p-3.5 text-xs text-[#F0F5F7] leading-relaxed space-y-2">
            <p>{errorMsg}</p>
            {(canResendVerification || errorMsg.toLowerCase().includes('verifikasi')) && email.trim() && (
              <button
                type="button"
                disabled={loading}
                onClick={handleResend}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B8D0DE] hover:text-white underline cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Kirim Ulang Email Verifikasi</span>
              </button>
            )}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 rounded-2xl border border-[#6FCF97]/50 bg-[#6FCF97]/15 p-3.5 text-xs text-[#F0F5F7] leading-relaxed">
            {infoMsg}
          </div>
        )}

        {tab === 'verify' ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/20 bg-white/8 p-4 space-y-2 text-sm text-[#F0F5F7]">
              <div className="flex items-center gap-2 font-semibold text-[#B8D0DE]">
                <Mail className="w-4 h-4" />
                <span>Cek Kotak Masuk / Spam</span>
              </div>
              <p className="text-xs text-[#B8D0DE] leading-relaxed">
                Kami telah mengirim tautan konfirmasi ke{' '}
                <span className="font-semibold text-[#F0F5F7]">{email.trim().toLowerCase()}</span>.
                Klik tautan tersebut terlebih dahulu sebelum login agar akun tidak ditolak.
              </p>
            </div>

            <GlassButton
              type="button"
              variant="primary"
              size="lg"
              disabled={loading}
              onClick={() => {
                setTab('login');
                setErrorMsg(null);
              }}
              className="w-full"
            >
              Saya Sudah Klik Link Verifikasi → Masuk
            </GlassButton>

            <GlassButton
              type="button"
              variant="glass"
              size="md"
              disabled={loading}
              onClick={handleResend}
              className="w-full"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Kirim Ulang Email Verifikasi</span>
            </GlassButton>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Contoh: Nadia Kusuma"
                    className="w-full glass-input px-4 py-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0812xxxxxxxx"
                    className="w-full glass-input px-4 py-3 text-sm"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-medium text-[#B8D0DE] mb-1.5">Alamat Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.id"
                className="w-full glass-input px-4 py-3 text-sm"
              />
            </div>

            {tab !== 'reset' && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-[#B8D0DE]">Kata Sandi</label>
                  {tab === 'login' && supabaseConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        setTab('reset');
                        setErrorMsg(null);
                        setInfoMsg(null);
                      }}
                      className="text-xs text-[#B8D0DE] hover:text-[#F0F5F7] underline cursor-pointer"
                    >
                      Lupa Kata Sandi?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full glass-input pl-4 pr-11 py-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#B8D0DE] hover:text-[#F0F5F7] p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <GlassButton
              type="submit"
              variant="primary"
              size="lg"
              disabled={loading}
              className="w-full mt-2"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading
                  ? 'Memproses...'
                  : tab === 'login'
                    ? 'Masuk Sekarang'
                    : tab === 'register'
                      ? 'Daftar & Lanjutkan'
                      : 'Kirim Link Reset Sandi'}
              </span>
            </GlassButton>

            {tab === 'reset' && (
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                  setInfoMsg(null);
                }}
                className="w-full text-center text-xs text-[#B8D0DE] hover:text-[#F0F5F7] py-1 cursor-pointer"
              >
                Kembali ke Halaman Masuk
              </button>
            )}
          </form>
        )}

        {/* Preview Quick Demo Access (Only shown when Supabase env is not yet configured) */}
        {!supabaseConnected && (
          <div className="mt-6 pt-5 border-t border-white/15">
            <p className="text-xs text-[#B8D0DE] mb-3">
              Mode Pratinjau Lokal aktif (belum terhubung ke Supabase):
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <GlassButton
                type="button"
                variant="glass"
                size="sm"
                onClick={() => quickDemoLogin('customer')}
              >
                <UserCheck className="w-3.5 h-3.5" />
                <span>Demo Pelanggan</span>
              </GlassButton>
              <GlassButton
                type="button"
                variant="glass"
                size="sm"
                onClick={() => quickDemoLogin('admin')}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#6FCF97]" />
                <span>Demo Admin</span>
              </GlassButton>
            </div>
          </div>
        )}
      </GlassCard>
    </div>
  );
};

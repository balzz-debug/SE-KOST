import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  CreditCard,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Send,
  User,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import type { PublicPage } from '../../types/kosku';
import { GlassButton } from '../ui/GlassPrimitives';

export const FloatingNavbar: React.FC = () => {
  const {
    publicPage,
    navigatePublic,
    currentUser,
    openAuthModal,
    logout,
    setMode,
    settings,
  } = useKosku();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { label: string; page?: PublicPage; anchorId?: string }[] = [
    { label: 'Beranda', page: 'beranda' },
    { label: 'Kamar', page: 'kamar' },
    { label: 'Fasilitas', page: 'fasilitas' },
    { label: 'Galeri', page: 'galeri-lokasi' },
    { label: 'Lokasi', page: 'galeri-lokasi', anchorId: 'lokasi-section' },
  ];

  const handleNavClick = (item: { page?: PublicPage; anchorId?: string }) => {
    setMobileMenuOpen(false);
    if (item.page) {
      navigatePublic(item.page);
      if (item.anchorId) {
        setTimeout(() => {
          document.getElementById(item.anchorId!)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
    }
  };

  const telegramHref = `https://t.me/${settings.telegramUsername.replace(/^@/, '')}`;

  return (
    <>
      <div className="fixed top-6 left-0 right-0 z-40 flex justify-center px-4 pointer-events-none">
        <header className="pointer-events-auto w-full max-w-[960px] lg:w-[68%] lg:min-w-[820px] glass-surface-deep rounded-full px-5 py-2.5 flex items-center justify-between gap-4">
          {/* Logo SE KOST */}
          <button
            type="button"
            onClick={() => navigatePublic('beranda')}
            className="text-lg font-semibold tracking-tight text-[#F0F5F7] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#B8D0DE] transition-colors"
          >
            {settings.kosName || 'SE KOST'}
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#F0F5F7]/85">
            {navItems.map((item) => {
              const isActive =
                item.page === publicPage &&
                !(item.label === 'Lokasi' && publicPage === 'galeri-lokasi');
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleNavClick(item)}
                  className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer py-1 border-b-2 ${
                    isActive
                      ? 'text-[#F0F5F7] border-[#B8D0DE]'
                      : 'border-transparent hover:text-[#B8D0DE]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 text-[#B8D0DE] hover:text-[#2AABEE] transition-colors py-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Komplain</span>
            </a>
          </nav>

          {/* Desktop Auth / Account Dropdown */}
          <div className="hidden lg:flex items-center gap-2.5 shrink-0" ref={dropdownRef}>
            {!currentUser ? (
              <>
                <GlassButton
                  variant="glass"
                  size="sm"
                  onClick={() => openAuthModal('login')}
                >
                  Masuk
                </GlassButton>
                <GlassButton
                  variant="primary"
                  size="sm"
                  onClick={() => openAuthModal('register')}
                >
                  Daftar
                </GlassButton>
              </>
            ) : (
              <div className="flex items-center gap-2">
                {currentUser.role === 'admin' && (
                  <GlassButton
                    variant="primary"
                    size="sm"
                    onClick={() => setMode('admin')}
                  >
                    <LayoutDashboard className="w-3.5 h-3.5" />
                    <span>Panel Admin</span>
                  </GlassButton>
                )}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setDropdownOpen((o) => !o)}
                    className="inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-white/14 hover:bg-white/22 border border-white/30 transition-colors cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#7394AC] text-[#101820] text-xs font-semibold flex items-center justify-center">
                      {currentUser.avatarInitials}
                    </span>
                    <span className="text-xs font-medium text-[#F0F5F7] max-w-[110px] truncate">
                      {currentUser.fullName}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#B8D0DE]" />
                  </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-3 w-60 glass-surface-deep rounded-[20px] p-2 shadow-2xl">
                    <div className="px-3 py-2 border-b border-white/15 mb-1">
                      <p className="text-xs font-semibold text-[#F0F5F7] truncate">
                        {currentUser.fullName}
                      </p>
                      <p className="text-[11px] text-[#B8D0DE] truncate">{currentUser.email}</p>
                    </div>

                    {currentUser.role === 'admin' && (
                      <button
                        type="button"
                        onClick={() => {
                          setDropdownOpen(false);
                          setMode('admin');
                        }}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#6FCF97] hover:bg-white/12 transition-colors cursor-pointer"
                      >
                        <LayoutDashboard className="w-4 h-4" />
                        <span>Panel Admin SE KOST</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigatePublic('pesanan-saya');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#F0F5F7] hover:bg-white/12 transition-colors cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-[#B8D0DE]" />
                      <span>Pesanan Saya</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigatePublic('pembayaran');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#F0F5F7] hover:bg-white/12 transition-colors cursor-pointer"
                    >
                      <CreditCard className="w-4 h-4 text-[#B8D0DE]" />
                      <span>Pembayaran</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigatePublic('riwayat-pembayaran');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#F0F5F7] hover:bg-white/12 transition-colors cursor-pointer"
                    >
                      <History className="w-4 h-4 text-[#B8D0DE]" />
                      <span>Riwayat Pembayaran</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigatePublic('profil');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#F0F5F7] hover:bg-white/12 transition-colors cursor-pointer"
                    >
                      <User className="w-4 h-4 text-[#B8D0DE]" />
                      <span>Profil</span>
                    </button>

                    <div className="my-1 border-t border-white/15" />

                    <button
                      type="button"
                      onClick={() => {
                        setDropdownOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#EB7A7A] hover:bg-[#EB7A7A]/15 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar</span>
                    </button>
                  </div>
                )}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Compact Hamburger */}
          <div className="flex lg:hidden items-center gap-2">
            {currentUser && (
              <button
                type="button"
                onClick={() => navigatePublic('pesanan-saya')}
                className="w-8 h-8 rounded-full bg-[#7394AC] text-[#101820] text-xs font-semibold flex items-center justify-center"
                aria-label="Akun Saya"
              >
                {currentUser.avatarInitials}
              </button>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              className="w-10 h-10 rounded-full bg-white/12 hover:bg-white/20 border border-white/25 flex items-center justify-center text-[#F0F5F7] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>
      </div>

      {/* Mobile Glass Panel */}
      {mobileMenuOpen && (
        <div className="fixed inset-x-4 top-24 z-40 lg:hidden glass-surface-deep rounded-[24px] p-5 shadow-2xl">
          <div className="flex flex-col gap-1.5">
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item)}
                className="w-full text-left px-4 py-3 rounded-2xl text-sm font-medium text-[#F0F5F7] hover:bg-white/12 transition-colors"
              >
                {item.label}
              </button>
            ))}
            <a
              href={telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium text-[#2AABEE] hover:bg-white/12 transition-colors"
            >
              <span>Komplain (Telegram)</span>
              <Send className="w-4 h-4" />
            </a>
          </div>

          <div className="my-3 border-t border-white/15" />

          {!currentUser ? (
            <div className="grid grid-cols-2 gap-3">
              <GlassButton
                variant="glass"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('login');
                }}
              >
                Masuk
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('register');
                }}
              >
                Daftar
              </GlassButton>
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {currentUser.role === 'admin' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setMode('admin');
                  }}
                  className="w-full text-left px-4 py-2.5 rounded-xl text-sm font-semibold text-[#6FCF97] hover:bg-white/10"
                >
                  Buka Panel Admin
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigatePublic('pesanan-saya');
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-[#F0F5F7] hover:bg-white/10"
              >
                Pesanan Saya
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigatePublic('pembayaran');
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-[#F0F5F7] hover:bg-white/10"
              >
                Pembayaran Tagihan
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigatePublic('riwayat-pembayaran');
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-[#F0F5F7] hover:bg-white/10"
              >
                Riwayat Pembayaran
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigatePublic('profil');
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-[#F0F5F7] hover:bg-white/10"
              >
                Profil
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logout();
                }}
                className="w-full text-left px-4 py-2.5 rounded-xl text-sm text-[#EB7A7A] hover:bg-[#EB7A7A]/15"
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      )}
    </>
  );
};

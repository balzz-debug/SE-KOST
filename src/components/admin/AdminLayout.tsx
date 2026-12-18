import React, { useState } from 'react';
import {
  BarChart3,
  BedDouble,
  ClipboardList,
  CreditCard,
  ExternalLink,
  Image,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useKosku } from '../../context/KoskuContext';
import type { AdminTab } from '../../types/kosku';
import {
  AdminBillsView,
  AdminBookingsView,
  AdminPaymentsView,
} from './AdminBookingsAndPayments';
import { AdminOverviewView, AdminRoomsView } from './AdminDashboardAndRooms';
import {
  AdminFacilitiesAndGalleryView,
  AdminReportsView,
  AdminResidentsView,
  AdminSettingsView,
} from './AdminOperationsAndSettings';
import { GlassButton } from '../ui/GlassPrimitives';

const ADMIN_MENUS: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'ringkasan', label: 'Ringkasan', icon: LayoutDashboard },
  { id: 'kamar', label: 'Kamar', icon: BedDouble },
  { id: 'pemesanan', label: 'Pemesanan', icon: ClipboardList },
  { id: 'penghuni', label: 'Penghuni', icon: Users },
  { id: 'tagihan', label: 'Tagihan Bulanan', icon: Receipt },
  { id: 'pembayaran', label: 'Pembayaran', icon: CreditCard },
  { id: 'fasilitas-galeri', label: 'Fasilitas & Galeri', icon: Image },
  { id: 'laporan', label: 'Laporan Keuangan', icon: BarChart3 },
  { id: 'pengaturan', label: 'Pengaturan', icon: Settings },
];

export const AdminLayout: React.FC = () => {
  const { adminTab, setAdminTab, setMode, currentUser, logout, settings } = useKosku();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const activeTitle = ADMIN_MENUS.find((m) => m.id === adminTab)?.label || 'Ringkasan';

  const renderContent = () => {
    switch (adminTab) {
      case 'ringkasan':
        return <AdminOverviewView />;
      case 'kamar':
        return <AdminRoomsView />;
      case 'pemesanan':
        return <AdminBookingsView />;
      case 'penghuni':
        return <AdminResidentsView />;
      case 'tagihan':
        return <AdminBillsView />;
      case 'pembayaran':
        return <AdminPaymentsView />;
      case 'fasilitas-galeri':
        return <AdminFacilitiesAndGalleryView />;
      case 'laporan':
        return <AdminReportsView />;
      case 'pengaturan':
        return <AdminSettingsView />;
      default:
        return <AdminOverviewView />;
    }
  };

  const SidebarContent = (
    <div className="flex flex-col h-full p-4">
      <div className="px-3 py-3 mb-4 border-b border-white/15">
        <p className="text-lg font-semibold text-[#F0F5F7]">SE KOST Admin</p>
        <p className="text-xs text-[#B8D0DE] truncate">{settings.kosName}</p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {ADMIN_MENUS.map((item) => {
          const Icon = item.icon;
          const isActive = adminTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setAdminTab(item.id);
                setMobileSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#7394AC] text-[#101820] font-semibold shadow-md'
                  : 'text-[#F0F5F7]/85 hover:bg-white/10'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-4 mt-4 border-t border-white/15 space-y-2">
        <GlassButton
          variant="glass"
          size="sm"
          className="w-full justify-start"
          onClick={() => setMode('public')}
        >
          <ExternalLink className="w-4 h-4" />
          <span>Lihat Website Publik</span>
        </GlassButton>
        <button
          type="button"
          onClick={logout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium text-[#EB7A7A] hover:bg-[#EB7A7A]/15 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar ({currentUser?.fullName || 'Admin'})</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[264px] shrink-0 p-4">
        <div className="sticky top-4 h-[calc(100vh-2rem)] glass-surface-deep rounded-[24px] overflow-hidden">
          {SidebarContent}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#101820]/70 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <aside className="relative z-10 w-[270px] h-full glass-surface-deep">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-[#F0F5F7]"
            >
              <X className="w-4 h-4" />
            </button>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Viewport */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:py-6 lg:pr-8 lg:pl-2">
        <header className="glass-surface-deep rounded-[20px] px-5 py-3.5 mb-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-[#F0F5F7]"
              aria-label="Buka menu admin"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[#B8D0DE] truncate">Panel Admin / {activeTitle}</p>
              <h1 className="text-lg sm:text-xl font-semibold text-[#F0F5F7] truncate">
                {activeTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <GlassButton
              variant="glass"
              size="sm"
              onClick={() => setMode('public')}
              className="hidden sm:inline-flex"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Website Publik</span>
            </GlassButton>
          </div>
        </header>

        <main>{renderContent()}</main>
      </div>
    </div>
  );
};

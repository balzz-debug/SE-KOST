import React from 'react';
import { AdminLayout } from './components/admin/AdminLayout';
import { AuthModal } from './components/public/AuthModal';
import { BookingFormPage, QrisPaymentModal } from './components/public/BookingAndQrisModal';
import {
  CustomerBillsPage,
  CustomerOrdersPage,
  CustomerPaymentHistoryPage,
  CustomerProfilePage,
} from './components/public/CustomerAccountPages';
import {
  FacilitiesPage,
  GalleryAndLocationPage,
} from './components/public/FacilitiesAndGalleryPages';
import { FloatingNavbar } from './components/public/FloatingNavbar';
import { HomePage } from './components/public/HomePage';
import { RoomDetailPage, RoomsCatalogPage } from './components/public/RoomsPage';
import { AmbientBackdrop, ToastContainer } from './components/ui/GlassPrimitives';
import { KoskuProvider, useKosku } from './context/KoskuContext';

const KoskuShell: React.FC = () => {
  const { mode, publicPage, currentUser, toasts, dismissToast } = useKosku();

  const renderPublicView = () => {
    switch (publicPage) {
      case 'beranda':
        return <HomePage />;
      case 'kamar':
        return <RoomsCatalogPage />;
      case 'detail-kamar':
        return <RoomDetailPage />;
      case 'fasilitas':
        return <FacilitiesPage />;
      case 'galeri-lokasi':
        return <GalleryAndLocationPage />;
      case 'pesan-kamar':
        return <BookingFormPage />;
      case 'pesanan-saya':
        return <CustomerOrdersPage />;
      case 'pembayaran':
        return <CustomerBillsPage />;
      case 'riwayat-pembayaran':
        return <CustomerPaymentHistoryPage />;
      case 'profil':
        return <CustomerProfilePage />;
      default:
        return <HomePage />;
    }
  };

  const isAdminSession = mode === 'admin' && currentUser?.role === 'admin';

  return (
    <div className="min-h-screen relative text-[#F0F5F7]">
      <AmbientBackdrop />

      {isAdminSession ? (
        <AdminLayout />
      ) : (
        <>
          <FloatingNavbar />
          <main>{renderPublicView()}</main>
        </>
      )}

      <AuthModal />
      <QrisPaymentModal />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <KoskuProvider>
      <KoskuShell />
    </KoskuProvider>
  );
}

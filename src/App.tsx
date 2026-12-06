import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

function RouteTracker() {
  const location = useLocation();
  useEffect(() => {
    const path = location.pathname;
    if (path.startsWith('/admin') || path.startsWith('/wali') || path.startsWith('/pengajar') || path.startsWith('/pengurus')) {
      localStorage.setItem('last_visited_route', path + location.search);
    }
  }, [location]);
  return null;
}
import { Database, Loader2 } from 'lucide-react';
import { dataService } from './services/data';

// Public Direct Pages (Fast Initial Load)
import MaintenancePage from './pages/MaintenancePage';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import FiturPage from './pages/FiturPage';
import TentangPage from './pages/TentangPage';
import AgendaPage from './pages/AgendaPage';
import GaleriPage from './pages/GaleriPage';
import ArtikelPage from './pages/ArtikelPage';
import ArtikelDetailPage from './pages/ArtikelDetailPage';
import PondokPutraPage from './pages/PondokPutraPage';
import PondokPutriPage from './pages/PondokPutriPage';
import FloatingWhatsApp from './components/FloatingWhatsApp';

// Internal Layouts (Lazy Loaded)
const AdminLayout = lazy(() => import('./layouts/AdminLayout').then(m => ({ default: m.AdminLayout })));
const PengajarLayout = lazy(() => import('./layouts/PengajarLayout').then(m => ({ default: m.PengajarLayout })));
const WaliLayout = lazy(() => import('./layouts/WaliLayout').then(m => ({ default: m.WaliLayout })));
const PengurusLayout = lazy(() => import('./layouts/PengurusLayout').then(m => ({ default: m.PengurusLayout })));

// Admin Pages (Lazy Loaded)
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const SantriManagement = lazy(() => import('./pages/admin/SantriManagement'));
const AbsensiManagement = lazy(() => import('./pages/admin/AbsensiManagement'));
const AbsensiRecap = lazy(() => import('./pages/admin/AbsensiRecap'));
const LaporanTerpadu = lazy(() => import('./pages/admin/LaporanTerpadu'));
const TahfidzManagement = lazy(() => import('./pages/admin/TahfidzManagement'));
const TahfidzRecap = lazy(() => import('./pages/admin/TahfidzRecap'));
const NilaiManagement = lazy(() => import('./pages/admin/NilaiManagement'));
const AgendaManagement = lazy(() => import('./pages/admin/AgendaManagement'));
const KontenManagement = lazy(() => import('./pages/admin/KontenManagement'));
const ArtikelManagement = lazy(() => import('./pages/admin/ArtikelManagement'));
const UserApproval = lazy(() => import('./pages/admin/UserApproval'));
const TahfidzDiploma = lazy(() => import('./pages/admin/TahfidzDiploma'));
const UangJajanManagement = lazy(() => import('./pages/admin/UangJajanManagement'));

// Pengurus Pages (Lazy Loaded)
const PengurusDashboard = lazy(() => import('./pages/pengurus/PengurusDashboard'));

// Pengajar Pages (Lazy Loaded)
const PengajarDashboard = lazy(() => import('./pages/pengajar/PengajarDashboard'));
const AbsensiPengajar = lazy(() => import('./pages/pengajar/AbsensiPengajar'));
const TahfidzPengajar = lazy(() => import('./pages/pengajar/TahfidzPengajar'));
const AgendaPengajar = lazy(() => import('./pages/pengajar/AgendaPengajar'));
const SantriPengajar = lazy(() => import('./pages/pengajar/SantriPengajar'));

// Wali Pages (Lazy Loaded)
const WaliDashboard = lazy(() => import('./pages/wali/WaliDashboard'));
const ProfilSantri = lazy(() => import('./pages/wali/ProfilSantri'));
const AgendaWali = lazy(() => import('./pages/wali/AgendaWali'));
const HafalanWali = lazy(() => import('./pages/wali/HafalanWali'));
const AbsensiWali = lazy(() => import('./pages/wali/AbsensiWali'));
const IjazahWali = lazy(() => import('./pages/wali/IjazahWali'));
const UangJajanWali = lazy(() => import('./pages/wali/UangJajanWali'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 p-6">
    <Loader2 className="w-8 h-8 text-[#A4C95A] animate-spin" />
    <span className="text-sm font-medium text-slate-500">Memuat halaman...</span>
  </div>
);

const SetupRequired = () => (
  <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 text-slate-900">
    <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center">
      <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <Database size={32} />
      </div>
      <h1 className="text-2xl font-bold text-slate-800 mb-2">Konfigurasi Backend Diperlukan</h1>
      <p className="text-slate-500 mb-6">Pastikan backend PHP & MySQL sudah terhubung dan berjalan.</p>
      <div className="space-y-4 text-left bg-slate-50 p-6 rounded-2xl border border-slate-100 mb-6">
        <div className="flex gap-3">
          <div className="flex-shrink-0 w-6 h-6 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center text-xs font-bold">1</div>
          <p className="text-sm font-medium text-slate-700">Import file database <span className="font-mono bg-white px-1 border rounded text-xs select-all">backend/schema.sql</span> ke phpMyAdmin.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex-shrink-0 w-6 h-6 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center text-xs font-bold">2</div>
          <p className="text-sm font-medium text-slate-700">Sesuaikan kredensial di <span className="font-mono bg-white px-1 border rounded text-xs select-all">backend/config.php</span>.</p>
        </div>
        <div className="flex gap-3">
          <div className="flex-shrink-0 w-6 h-6 bg-[#1e3a5f] text-white rounded-full flex items-center justify-center text-xs font-bold">3</div>
          <p className="text-sm font-medium text-slate-700">Pastikan folder <span className="font-mono bg-white px-1 border rounded text-xs select-all">backend/uploads/</span> memiliki izin tulis (chmod 755/777).</p>
        </div>
      </div>
    </div>
  </div>
);

function AppContent() {
  const { isConfigured, user, role } = useAuth();

  const [prefetching, setPrefetching] = useState(false);

  // Ambil alih splash screen dari HTML: fade-out lalu hapus dari DOM
  useEffect(() => {
    const splash = document.getElementById('splash');
    if (!splash) return;

    splash.style.pointerEvents = 'none';
    splash.style.opacity = '0';
    splash.addEventListener('transitionend', () => splash.remove(), { once: true });
    const timer = setTimeout(() => splash.remove(), 400);

    return () => clearTimeout(timer);
  }, []);

  // Prefetch data santri di background saat admin login (dinamis agar bundle publik tetap kecil)
  useEffect(() => {
    if (role === 'admin' && user) {
      import('./pages/admin/SantriManagement').then(({ initPrefetchDeps, prefetchSantriData }) => {
        initPrefetchDeps(dataService);
        setPrefetching(true);
        prefetchSantriData().finally(() => setPrefetching(false));
      }).catch(() => {});
    }
  }, [user, role]);

  if (!isConfigured) {
    return <SetupRequired />;
  }

  return (
    <>
      {/* Badge prefetch di pojok kiri bawah */}
      {prefetching && (
        <div className="fixed bottom-4 left-4 z-[9999] flex items-center gap-2 bg-white/90 backdrop-blur-sm border border-slate-200 shadow-lg rounded-full px-3.5 py-2 text-xs text-slate-500 animate-pulse pointer-events-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block"></span>
          Mempersiapkan data...
        </div>
      )}
    <BrowserRouter>
      <RouteTracker />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/pondok-putra" element={<PondokPutraPage />} />
        <Route path="/pondok-putri" element={<PondokPutriPage />} />
        <Route path="/fitur" element={<FiturPage />} />
        <Route path="/tentang" element={<TentangPage />} />
        <Route path="/artikel" element={<ArtikelPage />} />
        <Route path="/artikel/:slug" element={<ArtikelDetailPage />} />
        <Route path="/blog" element={<Navigate to="/artikel" replace />} />
        <Route path="/blog/:slug" element={<ArtikelDetailPage />} />
        <Route path="/agenda" element={<AgendaPage />} />
        <Route path="/galeri" element={<GaleriPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Admin Routes */}
        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="santri" element={<SantriManagement />} />
            <Route path="absensi" element={<AbsensiManagement />} />
            <Route path="absensi-rekap" element={<AbsensiRecap />} />
            <Route path="rekap-laporan" element={<LaporanTerpadu />} />
            <Route path="tahfidz" element={<TahfidzManagement />} />
            <Route path="tahfidz-rekap" element={<TahfidzRecap />} />
            <Route path="nilai" element={<NilaiManagement />} />
            <Route path="agenda" element={<AgendaManagement />} />
            {/* Khusus Super Admin: Kelola Artikel & Konten Landing Page */}
            <Route element={<ProtectedRoute allowedRoles={['superadmin']} />}>
              <Route path="artikel" element={<ArtikelManagement />} />
              <Route path="konten" element={<KontenManagement />} />
            </Route>
            <Route path="uang-jajan" element={<UangJajanManagement />} />
            <Route path="ijazah/:id" element={<TahfidzDiploma />} />
            <Route path="approval" element={<UserApproval />} />
          </Route>
        </Route>

        {/* Pengurus Routes */}
        <Route element={<ProtectedRoute allowedRoles={['pengurus']} />}>
          <Route path="/pengurus" element={<PengurusLayout />}>
            <Route index element={<PengurusDashboard />} />
            <Route path="absensi" element={<AbsensiManagement />} />
            <Route path="uang-jajan" element={<UangJajanManagement />} />
          </Route>
        </Route>

        {/* Pengajar Routes */}
        <Route element={<ProtectedRoute allowedRoles={['pengajar']} />}>
          <Route path="/pengajar" element={<PengajarLayout />}>
            <Route index element={<PengajarDashboard />} />
            <Route path="absensi" element={<AbsensiPengajar />} />
            <Route path="tahfidz" element={<TahfidzPengajar />} />
            <Route path="santri" element={<SantriPengajar />} />
            <Route path="agenda" element={<AgendaPengajar />} />
          </Route>
        </Route>

        {/* Wali Routes */}
        <Route element={<ProtectedRoute allowedRoles={['wali']} />}>
          <Route path="/wali" element={<WaliLayout />}>
            <Route index element={<WaliDashboard />} />
            <Route path="hafalan" element={<HafalanWali />} />
            <Route path="absensi" element={<AbsensiWali />} />
            <Route path="agenda" element={<AgendaWali />} />
            <Route path="uang-jajan" element={<UangJajanWali />} />
            <Route path="profil" element={<ProfilSantri />} />
            <Route path="ijazah" element={<IjazahWali />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      <FloatingWhatsApp />
    </BrowserRouter>
    </>
  );
}

// Rute-rute yang tetap bisa diakses jika dibuka di vercel
const ALLOWED_PATHS = ['/admin', '/pengajar', '/wali', '/pengurus', '/login', '/register'];

function isAllowedPath(pathname: string): boolean {
  return ALLOWED_PATHS.some((p) => pathname === p || pathname.startsWith(p + '/'));
}

export default function App() {
  const isVercel = typeof window !== 'undefined' && window.location.hostname.includes('vercel.app');
  if (isVercel && !isAllowedPath(window.location.pathname)) {
    return <MaintenancePage />;
  }

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
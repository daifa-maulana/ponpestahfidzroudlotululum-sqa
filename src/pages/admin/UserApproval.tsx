import React, { useState, useEffect, useMemo } from 'react';
import { dataService } from '../../services/data';
import { 
  UserCheck, 
  UserX, 
  Search, 
  ShieldCheck, 
  Loader2, 
  Trash2, 
  Key, 
  Copy, 
  Check, 
  Eye, 
  EyeOff, 
  Lock,
  Users
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { useToast } from '../../hooks/useToast';
import { Toast } from '../../components/Toast';
import { Modal } from '../../components/Modal';
import { useAuth } from '../../contexts/AuthContext';

export default function UserApproval() {
  const { isSuperAdmin, unit } = useAuth();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Tab untuk Super Admin
  const [superTab, setSuperTab] = useState<'all' | 'admin' | 'wali_putri' | 'wali_putra' | 'pengajar'>('all');
  
  // Tab untuk Admin Biasa (hanya menyetujui akun)
  const [adminTab, setAdminTab] = useState<'all' | 'pending' | 'approved'>('all');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedPassId, setCopiedPassId] = useState<string | null>(null);
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});

  const { toast, showToast } = useToast();

  // Reset password modal (Khusus Super Admin)
  const [resetModal, setResetModal] = useState<{
    isOpen: boolean;
    user: any | null;
    newPassword: string;
    isSaving: boolean;
  }>({
    isOpen: false,
    user: null,
    newPassword: '',
    isSaving: false,
  });

  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmText: 'Ya',
    onConfirm: () => {}
  });

  useEffect(() => {
    fetchProfiles();
  }, []);

  const fetchProfiles = async () => {
    try {
      const data = await dataService.getProfiles();
      setProfiles(Array.isArray(data) ? data : []);
    } catch (error) {
      showToast('Gagal memuat data pengguna', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getKnownPassword = (_email: string): string => {
    // [REDACTED_FOR_PUBLIC_SQA_REPO]: hardcoded password admin dihapus saat sanitasi publik
    return '[REDACTED]';
  };

  const copyToClipboard = (text: string, id: string, isPass = false) => {
    navigator.clipboard.writeText(text);
    if (isPass) {
      setCopiedPassId(id);
      setTimeout(() => setCopiedPassId(null), 2000);
      showToast('Password berhasil disalin', 'success');
    } else {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
      showToast('Email berhasil disalin', 'success');
    }
  };

  const toggleShowPassword = (id: string) => {
    setShowPasswordMap(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleApproval = async (id: string, approved: boolean) => {
    try {
      await dataService.updateProfile(id, { is_approved: approved });
      showToast(approved ? 'Akun berhasil disetujui' : 'Persetujuan akun dibatalkan', 'success');
      fetchProfiles();
    } catch (error) {
      showToast('Gagal mengubah status persetujuan', 'error');
    }
  };

  const handleRoleChange = async (id: string, role: string) => {
    if (!isSuperAdmin) {
      showToast('Hanya Super Administrator yang berhak mengubah peran akun', 'error');
      return;
    }
    try {
      await dataService.updateProfile(id, { role });
      showToast('Peran pengguna berhasil diperbarui', 'success');
      fetchProfiles();
    } catch (error) {
      showToast('Gagal mengubah peran', 'error');
    }
  };

  const handleSaveNewPassword = async () => {
    if (!isSuperAdmin) return;
    if (!resetModal.user || !resetModal.newPassword) return;
    setResetModal(prev => ({ ...prev, isSaving: true }));
    try {
      await dataService.updateProfile(resetModal.user.id, { password: resetModal.newPassword });
      showToast(`Password untuk ${resetModal.user.email} berhasil diubah!`, 'success');
      setResetModal({ isOpen: false, user: null, newPassword: '', isSaving: false });
      fetchProfiles();
    } catch (err: any) {
      showToast(err.message || 'Gagal mengubah password', 'error');
      setResetModal(prev => ({ ...prev, isSaving: false }));
    }
  };

  const handleDeleteUser = (id: string, nameOrEmail: string) => {
    if (!isSuperAdmin) {
      showToast('Hanya Super Administrator yang berhak menghapus akun pengguna', 'error');
      return;
    }
    setConfirmModal({
      isOpen: true,
      title: 'Hapus Akun Pengguna',
      message: `Apakah Anda yakin ingin menghapus akun "${nameOrEmail}"? Tindakan ini akan menghapus seluruh akses akun dan tidak dapat dibatalkan.`,
      confirmText: 'Ya, Hapus Akun',
      onConfirm: async () => {
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        try {
          await dataService.deleteUser(id);
          showToast('Akun berhasil dihapus', 'success');
          fetchProfiles();
        } catch (error: any) {
          showToast(error.message || 'Gagal menghapus akun', 'error');
        }
      }
    });
  };

  const filteredProfiles = useMemo(() => {
    return profiles.filter(p => {
      const q = searchTerm.toLowerCase();
      const matchesSearch = 
        (p.full_name?.toLowerCase() || '').includes(q) ||
        (p.email?.toLowerCase() || '').includes(q) ||
        (p.role?.toLowerCase() || '').includes(q);

      if (!matchesSearch) return false;

      // Filter khusus Super Admin
      if (isSuperAdmin) {
        const pUnit = (p.unit || 'putra').toLowerCase();
        const pRole = (p.role || '').toLowerCase();

        if (superTab === 'admin') {
          return pRole === 'admin' || pRole === 'superadmin' || pRole === 'pengurus';
        }
        if (superTab === 'wali_putri') {
          return pRole === 'wali' && pUnit === 'putri';
        }
        if (superTab === 'wali_putra') {
          return pRole === 'wali' && pUnit !== 'putri';
        }
        if (superTab === 'pengajar') {
          return pRole === 'pengajar';
        }
        return true;
      }

      // Filter untuk Admin Biasa (hanya persetujuan)
      if (adminTab === 'pending') {
        return !p.is_approved;
      }
      if (adminTab === 'approved') {
        return !!p.is_approved;
      }

      return true;
    });
  }, [profiles, searchTerm, isSuperAdmin, superTab, adminTab]);

  const superCounts = useMemo(() => {
    const admin = profiles.filter(p => ['admin', 'superadmin', 'pengurus'].includes(p.role)).length;
    const waliPutri = profiles.filter(p => p.role === 'wali' && (p.unit === 'putri')).length;
    const waliPutra = profiles.filter(p => p.role === 'wali' && (p.unit !== 'putri')).length;
    const pengajar = profiles.filter(p => p.role === 'pengajar').length;
    return { all: profiles.length, admin, waliPutri, waliPutra, pengajar };
  }, [profiles]);

  const adminCounts = useMemo(() => {
    const pending = profiles.filter(p => !p.is_approved).length;
    const approved = profiles.filter(p => !!p.is_approved).length;
    return { all: profiles.length, pending, approved };
  }, [profiles]);

  const roleOptions = [
    { value: 'superadmin', label: 'Super Administrator' },
    { value: 'admin', label: 'Administrator' },
    { value: 'pengurus', label: 'Pengurus' },
    { value: 'pengajar', label: 'Pengajar' },
    { value: 'wali', label: 'Wali Santri' },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="page-header">
              {isSuperAdmin ? 'Daftar Akun & Kredensial' : 'Persetujuan Akun'}
            </h1>
            <span className={cn(
              "text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider border",
              isSuperAdmin 
                ? "bg-purple-100 text-purple-700 border-purple-200"
                : "bg-blue-100 text-blue-700 border-blue-200"
            )}>
              {isSuperAdmin ? '👑 Super Admin (Full Akses)' : `Admin ${unit === 'putri' ? 'Putri' : 'Putra'} (Persetujuan)`}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            {isSuperAdmin 
              ? 'Pusat kontrol penuh Super Admin: daftar seluruh akun Gmail, kredensial password, ubah peran, dan persetujuan'
              : 'Persetujuan aktivasi akun pendaftaran pengguna baru. Pengelolaan kredensial & peran dipegang Super Admin.'}
          </p>
        </div>
      </div>

      {/* Tabs Filter */}
      {isSuperAdmin ? (
        /* Tabs untuk Super Admin */
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSuperTab('all')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              superTab === 'all'
                ? "bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            Semua Akun ({superCounts.all})
          </button>
          <button
            onClick={() => setSuperTab('admin')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              superTab === 'admin'
                ? "bg-purple-600 text-white border-purple-600 shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            👑 Admin & Pengurus ({superCounts.admin})
          </button>
          <button
            onClick={() => setSuperTab('wali_putri')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              superTab === 'wali_putri'
                ? "bg-pink-600 text-white border-pink-600 shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            👧 Wali Putri ({superCounts.waliPutri})
          </button>
          <button
            onClick={() => setSuperTab('wali_putra')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              superTab === 'wali_putra'
                ? "bg-blue-600 text-white border-blue-600 shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            👦 Wali Putra ({superCounts.waliPutra})
          </button>
          <button
            onClick={() => setSuperTab('pengajar')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              superTab === 'pengajar'
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            📖 Pengajar ({superCounts.pengajar})
          </button>
        </div>
      ) : (
        /* Tabs untuk Admin Biasa */
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setAdminTab('all')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              adminTab === 'all'
                ? "bg-[#1e3a5f] text-white border-[#1e3a5f] shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            Semua Pengguna ({adminCounts.all})
          </button>
          <button
            onClick={() => setAdminTab('pending')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              adminTab === 'pending'
                ? "bg-amber-500 text-white border-amber-500 shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            ⏳ Menunggu Persetujuan ({adminCounts.pending})
          </button>
          <button
            onClick={() => setAdminTab('approved')}
            className={cn(
              "px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap border cursor-pointer",
              adminTab === 'approved'
                ? "bg-emerald-600 text-white border-emerald-600 shadow-sm font-black"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            )}
          >
            ✅ Sudah Aktif ({adminCounts.approved})
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="card p-4">
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, email Gmail, peran, atau unit..."
            className="input-field pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100">
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Pengguna</th>
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Email (Gmail)</th>
                {isSuperAdmin && (
                  <th className="px-5 py-3 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Password</th>
                )}
                <th className="px-5 py-3 text-left text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Unit / Peran</th>
                <th className="px-5 py-3 text-center text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="px-5 py-3 text-right text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 6 : 5} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 size={22} className="animate-spin text-slate-300" />
                      <span className="text-sm text-slate-400">Memuat data akun...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredProfiles.length === 0 ? (
                <tr>
                  <td colSpan={isSuperAdmin ? 6 : 5} className="px-5 py-12 text-center text-sm text-slate-400">
                    Tidak ada akun yang sesuai kriteria pencarian.
                  </td>
                </tr>
              ) : filteredProfiles.map((p) => {
                const knownPass = getKnownPassword(p.email);
                const isPassVisible = showPasswordMap[p.id] || false;
                const isPutri = p.unit === 'putri';
                const isSuper = p.role === 'superadmin' || p.unit === 'all';

                return (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                    {/* User Info */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-2xs",
                          isSuper ? "bg-purple-600" : isPutri ? "bg-pink-600" : "bg-[#1e3a5f]"
                        )}>
                          {(p.full_name || p.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800 leading-tight">
                            {p.full_name || 'Tanpa Nama'}
                          </p>
                          <span className={cn(
                            "inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded-full mt-1 border",
                            isSuper 
                              ? "bg-purple-50 text-purple-700 border-purple-200" 
                              : isPutri 
                              ? "bg-pink-50 text-pink-700 border-pink-200" 
                              : "bg-blue-50 text-blue-700 border-blue-200"
                          )}>
                            {isSuper ? '🌐 Putra & Putri' : isPutri ? '👧 Putri' : '👦 Putra'}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Email with 1-click Copy */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-medium text-slate-700">{p.email}</span>
                        <button
                          type="button"
                          onClick={() => copyToClipboard(p.email, p.id, false)}
                          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded transition-colors"
                          title="Salin Email"
                        >
                          {copiedId === p.id ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                        </button>
                      </div>
                    </td>

                    {/* Password (Hanya Tampil untuk Super Admin) */}
                    {isSuperAdmin && (
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 bg-slate-100/80 px-2.5 py-1.5 rounded-lg border border-slate-200/70 w-fit">
                          <Lock size={12} className="text-slate-400" />
                          <span className="text-xs font-mono font-bold text-slate-800 tracking-wider">
                            {isPassVisible ? knownPass : '••••••••'}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleShowPassword(p.id)}
                            className="p-0.5 text-slate-400 hover:text-slate-600 ml-1 transition-colors"
                            title={isPassVisible ? "Sembunyikan" : "Tampilkan"}
                          >
                            {isPassVisible ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(knownPass, p.id, true)}
                            className="p-0.5 text-slate-400 hover:text-slate-600 transition-colors"
                            title="Salin Password"
                          >
                            {copiedPassId === p.id ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
                          </button>
                        </div>
                      </td>
                    )}

                    {/* Role selector (Dropdown untuk Super Admin, Read-only badge untuk Admin biasa) */}
                    <td className="px-5 py-4 whitespace-nowrap">
                      {isSuperAdmin ? (
                        <div className="relative w-fit">
                          <select
                            className="text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#1e3a5f]/20 appearance-none pr-7 cursor-pointer"
                            value={p.role}
                            onChange={(e) => handleRoleChange(p.id, e.target.value)}
                          >
                            {roleOptions.map(opt => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                          <ShieldCheck className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={12} />
                        </div>
                      ) : (
                        <span className="px-2.5 py-1 bg-slate-100 text-slate-700 font-bold text-xs rounded-lg capitalize border border-slate-200">
                          {p.role}
                        </span>
                      )}
                    </td>

                    {/* Approval Status */}
                    <td className="px-5 py-4 whitespace-nowrap text-center">
                      <span className={cn(
                        p.is_approved ? "badge-green" : "badge-amber"
                      )}>
                        {p.is_approved ? 'Aktif' : 'Menunggu'}
                      </span>
                    </td>

                    {/* Action buttons */}
                    <td className="px-5 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Tombol Reset Password (Khusus Super Admin) */}
                        {isSuperAdmin && (
                          <button
                            type="button"
                            onClick={() => setResetModal({ isOpen: true, user: p, newPassword: '', isSaving: false })}
                            className="p-1.5 text-slate-500 hover:text-[#1e3a5f] hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                            title="Ubah Password Akun Ini"
                          >
                            <Key size={14} />
                          </button>
                        )}

                        {/* Approval toggle (Bisa dilakukan oleh Admin biasa & Super Admin) */}
                        {!p.is_approved ? (
                          <button
                            onClick={() => handleApproval(p.id, true)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 rounded-lg text-xs font-semibold transition-colors"
                            title="Setujui Akun"
                          >
                            <UserCheck size={13} />
                            Setujui
                          </button>
                        ) : (
                          <button
                            onClick={() => handleApproval(p.id, false)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-50 text-slate-500 hover:bg-amber-50 hover:text-amber-700 border border-slate-200 rounded-lg text-xs font-semibold transition-colors"
                            title="Cabut Persetujuan"
                          >
                            <UserX size={13} />
                            Cabut
                          </button>
                        )}

                        {/* Tombol Hapus Akun (Khusus Super Admin) */}
                        {isSuperAdmin && (
                          <button
                            onClick={() => handleDeleteUser(p.id, p.full_name || p.email)}
                            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 border border-slate-200 hover:border-red-100 rounded-lg transition-colors"
                            title="Hapus Akun Pengguna"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Reset Password (Khusus Super Admin) */}
      {isSuperAdmin && (
        <Modal
          isOpen={resetModal.isOpen}
          onClose={() => setResetModal({ isOpen: false, user: null, newPassword: '', isSaving: false })}
          title="Ubah / Reset Password Pengguna"
          className="max-w-md"
        >
          <div className="space-y-4">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <p className="text-xs text-slate-400 font-medium">Akun Pengguna</p>
              <p className="text-sm font-bold text-slate-800">{resetModal.user?.full_name || 'Pengguna'}</p>
              <p className="text-xs font-mono text-slate-600 mt-0.5">{resetModal.user?.email}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Password Baru
              </label>
              <input
                type="text"
                placeholder="Masukkan password baru (misal: 123456 / admin123)..."
                value={resetModal.newPassword}
                onChange={(e) => setResetModal(prev => ({ ...prev, newPassword: e.target.value }))}
                className="input-field"
                autoFocus
              />
              <p className="text-[11px] text-slate-400 mt-1">
                Password akan otomatis di-enkripsi bcrypt dan langsung aktif di database.
              </p>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setResetModal({ isOpen: false, user: null, newPassword: '', isSaving: false })}
                className="btn-secondary flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={!resetModal.newPassword || resetModal.isSaving}
                onClick={handleSaveNewPassword}
                className="btn-primary flex-1 disabled:opacity-50"
              >
                {resetModal.isSaving ? 'Menyimpan...' : 'Simpan Password'}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirm Delete Modal */}
      <Modal 
        isOpen={confirmModal.isOpen} 
        onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} 
        title={confirmModal.title}
        className="max-w-md"
      >
        <div className="space-y-6">
          <p className="text-slate-600 leading-relaxed">
            {confirmModal.message}
          </p>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))} className="btn-secondary flex-1">Batal</button>
            <button onClick={confirmModal.onConfirm} className="btn-primary bg-red-600 hover:bg-red-700 text-white border-transparent flex-1">
              {confirmModal.confirmText}
            </button>
          </div>
        </div>
      </Modal>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => {}} />}
    </div>
  );
}

import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Mail, Lock, LogIn, Loader2, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import { motion } from 'motion/react';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      localStorage.setItem('remember_me', rememberMe ? 'true' : 'false');

      const user = await login(email, password, rememberMe);

      const stateFrom = (location.state as any)?.from;
      const storedFrom = localStorage.getItem('last_visited_route');
      const rolePrefix = `/${user.role}`;
      const targetRoute = stateFrom || storedFrom;

      if (targetRoute && targetRoute !== '/login' && targetRoute !== '/' && (targetRoute.startsWith(rolePrefix) || (user.role === 'superadmin' && targetRoute.startsWith('/admin')))) {
        navigate(targetRoute, { replace: true });
      } else {
        if (user.role === 'admin' || user.role === 'superadmin') navigate('/admin');
        else if (user.role === 'pengajar') navigate('/pengajar');
        else if (user.role === 'pengurus') navigate('/pengurus');
        else navigate('/wali');
      }

    } catch (err: any) {
      if (err.message === 'Failed to fetch' || err.message?.toLowerCase().includes('fetch')) {
        setError('Gagal menghubungi server. Periksa koneksi internet Anda.');
      } else {
        setError(err.message || 'Gagal masuk. Periksa kembali email dan kata sandi Anda.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-4 relative">
      <Link to="/" className="absolute top-6 left-6 md:top-8 md:left-8 flex items-center gap-2 text-slate-500 hover:text-pesantren-green transition-all duration-300 font-bold bg-white/50 backdrop-blur-md px-4 py-2 rounded-full border border-white/60 shadow-sm hover:shadow-md hover:-translate-x-1">
         <ArrowLeft size={18} />
         <span className="hidden sm:inline">Kembali ke Beranda</span>
      </Link>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        {/* Logo & Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 mb-5 relative">
            <div className="absolute inset-0 bg-pesantren-yellow rounded-full blur-md opacity-50"></div>
            <img src="/logo.png" alt="Logo" className="w-full h-full rounded-full relative z-10 bg-white p-1 shadow-lg object-contain" onError={(e) => { e.currentTarget.src = 'https://ui-avatars.com/api/?name=RU&background=A4C95A&color=fff'; }} />
          </div>
          <h1 className="text-3xl font-display font-black text-pesantren-dark mb-1">Portal Masuk</h1>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">Sistem Roudlotul 'Ulum</p>
        </div>

        {/* Form Card */}
        <div className="glass-panel p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 bg-rose-50 border border-rose-100 text-rose-700 text-sm rounded-xl flex items-start gap-3 font-medium"
              >
                <div className="w-1.5 h-1.5 bg-rose-500 rounded-full mt-1.5 flex-shrink-0"></div>
                <span>{error}</span>
              </motion.div>
            )}

            <div>
              <label htmlFor="email" className="form-label">Alamat Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  className="input-field pl-12"
                  placeholder="contoh@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="form-label">Kata Sandi</label>
              <div className="relative">
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-field pl-12 pr-12"
                  placeholder="Masukkan kata sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-pesantren-green transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between mt-2">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-pesantren-green focus:ring-pesantren-green/20"
                />
                <span className="text-xs font-semibold text-slate-500">Ingat Saya</span>
              </label>
            </div>

            <button
              id="login-btn"
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 mt-4 text-base"
            >
              {loading ? (
                <Loader2 size={20} className="animate-spin" />
              ) : (
                <LogIn size={20} />
              )}
              <span>{loading ? 'Memverifikasi...' : 'Masuk Sistem'}</span>
            </button>

            {/* Production Clean Form */}
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100/50 text-center">
            <p className="text-sm font-medium text-slate-500">
              Belum punya akun?{' '}
              <Link to="/register" className="text-pesantren-blue font-bold hover:text-[#3da0d1] transition-colors">
                Daftar sekarang
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-6">
          © 2026 Pesantren Roudhlatul Ulum
        </p>
      </motion.div>
    </div>
  );
}

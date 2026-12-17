import {KeyRound, Lock, ShieldCheck, UserPlus} from 'lucide-react';
import {useEffect, useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {Link, useNavigate, useSearchParams} from 'react-router-dom';
import {useApp} from '../context/AppContext.tsx';
import {api, getApiError} from '../lib/api.ts';
import type {User} from '../types.ts';

export function CustomerLoginPage() {
  const {setAuthSession, t} = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{user: User; token: string}>('/auth/login', {
        email,
        password,
        portal: 'customer',
      });
      setAuthSession(res.data.user, res.data.token);
      toast.success(t('Signed in successfully!', 'सफलतापूर्वक लॉगिन हो गया!'));
      navigate(res.data.user.role === 'admin' ? '/admin' : redirect, {replace: true});
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[75vh] bg-[#FFFDF7] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="w-10 h-10 rounded-xl bg-[#FFF8E7] border border-[#E8DCC4] flex items-center justify-center text-[#800020] mb-3">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">
            {t('Customer Login', 'ग्राहक लॉगिन')}
          </h1>
          <p className="text-sm text-[#6B7280]">
            {t('Sign in to book services and track your booking status.', 'सेवाएं बुक करने और अपनी बुकिंग देखने के लिए लॉगिन करें।')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Email Address', 'ईमेल पता')}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Password', 'पासवर्ड')}</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
          >
            {loading ? t('Signing in...', 'लॉगिन हो रहा है...') : t('Sign In', 'लॉगिन करें')}
          </button>
        </form>

        <div className="pt-4 border-t border-[#F3ECE0] flex items-center justify-between text-xs text-[#4B5563]">
          <Link to="/register" className="font-semibold text-[#800020] hover:underline">
            {t('Create New Account', 'नया खाता बनाएं')}
          </Link>
          <Link to="/admin/login" className="hover:text-[#800020]">
            {t('Admin Login', 'एडमिन लॉगिन')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function CustomerRegisterPage() {
  const {setAuthSession, t} = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      toast.error(t('Please enter a valid 10-digit mobile number.', 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।'));
      return;
    }
    if (form.password.length < 6) {
      toast.error(t('Password must be at least 6 characters.', 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।'));
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error(t('Password and Confirm Password do not match.', 'पासवर्ड और कन्फर्म पासवर्ड मेल नहीं खाते।'));
      return;
    }

    setLoading(true);
    try {
      const res = await api.post<{user: User; token: string}>('/auth/register', form);
      setAuthSession(res.data.user, res.data.token);
      toast.success(t('Account created successfully!', 'खाता सफलतापूर्वक बन गया!'));
      navigate('/dashboard', {replace: true});
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[75vh] bg-[#FFFDF7] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="w-10 h-10 rounded-xl bg-[#FFF8E7] border border-[#E8DCC4] flex items-center justify-center text-[#800020] mb-3">
            <UserPlus className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">
            {t('Customer Registration', 'नया ग्राहक पंजीकरण')}
          </h1>
          <p className="text-sm text-[#6B7280]">
            {t('Register to book wedding tents, packages, and manage payments.', 'टेंट और पैकेज बुकिंग के लिए अपना खाता बनाएं।')}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Full Name', 'पूरा नाम')} *</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({...form, fullName: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Mobile Number', 'मोबाइल नंबर')} *</label>
            <input
              type="tel"
              required
              maxLength={10}
              value={form.mobile}
              onChange={(e) => setForm({...form, mobile: e.target.value})}
              placeholder="10-digit Indian mobile"
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Email Address', 'ईमेल पता')} *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Password', 'पासवर्ड')} *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => setForm({...form, password: e.target.value})}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Confirm Password', 'पासवर्ड दोहराएं')} *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.confirmPassword}
                onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
          >
            {loading ? t('Creating Account...', 'खाता बन रहा है...') : t('Create Account', 'पंजीकरण करें')}
          </button>
        </form>

        <div className="pt-4 border-t border-[#F3ECE0] text-center text-xs text-[#4B5563]">
          {t('Already registered?', 'पहले से खाता है?')}{' '}
          <Link to="/login" className="font-semibold text-[#800020] hover:underline">
            {t('Sign In', 'लॉगिन करें')}
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginPage() {
  const {setAuthSession, t} = useApp();
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [email, setEmail] = useState('admin@sktenthouse.in');
  const [fullName, setFullName] = useState('ChandraBhan Nishad');
  const [mobile, setMobile] = useState('7016948282');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get<{needsAdminSetup: boolean; adminEmailHint: string}>('/auth/admin-status')
      .then((res) => {
        setNeedsSetup(res.data.needsAdminSetup);
        if (res.data.adminEmailHint) setEmail(res.data.adminEmailHint);
      })
      .catch(() => setNeedsSetup(false))
      .finally(() => setChecking(false));
  }, []);

  async function handleSetup(e: FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const res = await api.post<{user: User; token: string}>('/auth/admin-bootstrap', {
        fullName,
        mobile,
        email,
        password,
        confirmPassword,
      });
      setAuthSession(res.data.user, res.data.token);
      toast.success('Administrator account initialized and signed in!');
      navigate('/admin', {replace: true});
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post<{user: User; token: string}>('/auth/login', {
        email,
        password,
        portal: 'admin',
      });
      setAuthSession(res.data.user, res.data.token);
      toast.success('Welcome back, Administrator!');
      navigate('/admin', {replace: true});
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[75vh] bg-[#FFFDF7] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="w-10 h-10 rounded-xl bg-[#800020] text-[#D4AF37] flex items-center justify-center mb-3">
            {needsSetup ? <KeyRound className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
          </div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">
            {needsSetup ? t('First-Run Admin Setup', 'प्रथम बार एडमिन सेटअप') : t('Administrator Login', 'एडमिन लॉगिन')}
          </h1>
          <p className="text-sm text-[#6B7280]">
            {needsSetup
              ? t(
                  'Claim your S.K Tent House administrator account by setting an initial owner password.',
                  'एस.के टेंट हाउस एडमिन खाता शुरू करने के लिए अपना पासवर्ड सेट करें।'
                )
              : t(
                  'Restricted portal for ChandraBhan Nishad / S.K Tent House management.',
                  'एस.के टेंट हाउस प्रबंधन के लिए सुरक्षित लॉगिन।'
                )}
          </p>
        </div>

        {checking ? (
          <div className="h-44 bg-[#FFF8E7] rounded-xl animate-pulse" />
        ) : needsSetup ? (
          <form onSubmit={handleSetup} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Owner Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Mobile Number</label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">Set Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">Confirm Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
            >
              {loading ? 'Setting up...' : 'Claim Admin Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Admin Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Admin Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In to Admin Panel'}
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-[#F3ECE0] text-center text-xs text-[#6B7280]">
          <Link to="/" className="hover:text-[#800020]">
            {t('Return to Public Website', 'मुख्य वेबसाइट पर वापस जाएं')}
          </Link>
        </div>
      </div>
    </div>
  );
}

import {Menu, X} from 'lucide-react';
import {useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {useApp} from '../context/AppContext.tsx';

export function Navbar() {
  const {user, settings, t, language, setLanguage} = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {to: '/', label: t('Home', 'होम')},
    {to: '/services', label: t('Services', 'सेवाएं')},
    {to: '/packages', label: t('Packages', 'पैकेज')},
    {to: '/gallery', label: t('Gallery', 'गैलरी')},
    {to: '/contact', label: t('Contact', 'संपर्क')},
  ];

  const primaryHref = user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/dashboard/book';
  const primaryLabel = user
    ? user.role === 'admin'
      ? t('Admin Panel', 'एडमिन पैनल')
      : t('Dashboard', 'डैशबोर्ड')
    : t('Book Now', 'बुक करें');

  return (
    <header className="sticky top-0 z-40 bg-[#FFFDF7]/95 backdrop-blur-sm border-b border-[#E8DCC4]">
      {/* Strict 3-zone Top Bar Contract */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element Brand wordmark */}
        <Link
          to="/"
          className="font-display text-xl sm:text-2xl font-bold tracking-tight text-[#800020] whitespace-nowrap shrink-0"
        >
          {settings?.businessName || 'S.K Tent House'}
        </Link>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#1F2937]">
          {navItems.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  active
                    ? 'text-[#800020] border-[#800020]'
                    : 'border-transparent hover:text-[#800020] hover:border-[#D4AF37]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary CTA on desktop + mobile toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={primaryHref}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#800020] rounded-lg hover:bg-[#660019] transition-colors whitespace-nowrap shrink-0"
          >
            {primaryLabel}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-[#1F2937] hover:bg-[#FFF8E7] transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E8DCC4] bg-[#FFFDF7] px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#1F2937] hover:bg-[#FFF8E7] hover:text-[#800020]"
            >
              {item.label}
            </Link>
          ))}
          <Link
            to="/about"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#1F2937] hover:bg-[#FFF8E7] hover:text-[#800020]"
          >
            {t('About Us', 'हमारे बारे में')}
          </Link>
          <div className="pt-2 border-t border-[#E8DCC4] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-3 py-2 text-xs font-medium border border-[#D4AF37] text-[#800020] rounded-lg"
            >
              {language === 'en' ? 'हिन्दी में देखें' : 'Switch to English'}
            </button>
            <div className="flex items-center gap-2">
              {!user && (
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="px-3 py-2 text-xs font-semibold text-[#800020] border border-[#800020] rounded-lg"
                >
                  {t('Login', 'लॉगिन')}
                </Link>
              )}
              <Link
                to={primaryHref}
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#800020] rounded-lg"
              >
                {primaryLabel}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

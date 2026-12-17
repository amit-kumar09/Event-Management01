import {MapPin, MessageCircle, Phone} from 'lucide-react';
import {Link} from 'react-router-dom';
import {useApp} from '../context/AppContext.tsx';

export function Footer() {
  const {settings, t, language, setLanguage} = useApp();
  const businessName = settings?.businessName || 'S.K Tent House';
  const ownerName = settings?.ownerName || 'चन्द्रभान निषाद (ChandraBhan Nishad)';
  const mobile = settings?.mobile || '7016948282';
  const altMobile = settings?.alternateMobile || '9265079958';
  const whatsapp = settings?.whatsappNumber || '917016948282';
  const address = settings?.address || 'Khampur Bijhuri, Sultanpur, Uttar Pradesh, India';

  return (
    <footer className="bg-[#1F2937] text-[#F9FAFB] border-t border-[#D4AF37]/40 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2 space-y-4">
          <div className="font-display text-2xl font-bold text-[#D4AF37]">{businessName}</div>
          <p className="text-sm text-gray-300 leading-relaxed max-w-md">
            {t(
              'Wedding Tent House, Light Decoration, Jaimala Stage, Mandap & Event Arrangements in Sultanpur.',
              'सुल्तानपुर में शादी टेंट हाउस, लाइट सजावट, जयमाला स्टेज, मंडप और पारिवारिक कार्यक्रमों की विश्वसनीय व्यवस्था।'
            )}
          </p>
          <p className="text-sm text-gray-300">
            <span className="text-[#D4AF37] font-medium">{t('Proprietor:', 'संचालक:')}</span> {ownerName}
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={`tel:${mobile}`}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#990026] transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5" />
              {mobile}
            </a>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#166534] text-white rounded-lg hover:bg-[#15803d] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="px-3 py-2 text-xs font-medium border border-gray-600 rounded-lg text-gray-200 hover:border-[#D4AF37] hover:text-[#D4AF37] transition-colors whitespace-nowrap"
            >
              {language === 'en' ? 'हिन्दी' : 'English'}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#D4AF37] tracking-wide">{t('Quick Links', 'मुख्य लिंक')}</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li><Link to="/" className="hover:text-[#D4AF37] transition-colors">{t('Home', 'होम')}</Link></li>
            <li><Link to="/about" className="hover:text-[#D4AF37] transition-colors">{t('About Us', 'हमारे बारे में')}</Link></li>
            <li><Link to="/services" className="hover:text-[#D4AF37] transition-colors">{t('Services', 'सेवाएं')}</Link></li>
            <li><Link to="/packages" className="hover:text-[#D4AF37] transition-colors">{t('Packages', 'पैकेज')}</Link></li>
            <li><Link to="/gallery" className="hover:text-[#D4AF37] transition-colors">{t('Gallery', 'गैलरी')}</Link></li>
            <li><Link to="/contact" className="hover:text-[#D4AF37] transition-colors">{t('Contact Us', 'संपर्क करें')}</Link></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-[#D4AF37] tracking-wide">{t('Portals & Address', 'पोर्टल और पता')}</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li><Link to="/login" className="hover:text-[#D4AF37] transition-colors">{t('Customer Login', 'ग्राहक लॉगिन')}</Link></li>
            <li><Link to="/register" className="hover:text-[#D4AF37] transition-colors">{t('Customer Register', 'नया खाता बनाएं')}</Link></li>
            <li><Link to="/admin/login" className="hover:text-[#D4AF37] transition-colors">{t('Admin Login', 'एडमिन लॉगिन')}</Link></li>
          </ul>
          <div className="pt-2 text-xs text-gray-400 space-y-1.5">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
              <span>{address}</span>
            </p>
            <p className="font-mono tabular-nums">Mob: {mobile} / {altMobile}</p>
          </div>
        </div>
      </div>
      <div className="border-t border-gray-800 py-4 px-4 sm:px-6 text-center text-xs text-gray-400">
        © {new Date().getFullYear()} {businessName} · Khampur Bijhuri, Sultanpur, Uttar Pradesh
      </div>
    </footer>
  );
}

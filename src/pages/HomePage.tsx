import {ArrowRight, CheckCircle2, MapPin, MessageCircle, Phone} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {SafeImage} from '../components/SafeImage.tsx';
import {formatINR, useApp} from '../context/AppContext.tsx';
import {api} from '../lib/api.ts';
import type {GalleryItem, PackageItem, Service} from '../types.ts';

export function HomePage() {
  const {settings, t, language, setLanguage} = useApp();
  const [services, setServices] = useState<Service[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    Promise.all([api.get('/services'), api.get('/packages'), api.get('/gallery')])
      .then(([sRes, pRes, gRes]) => {
        if (!mounted) return;
        setServices((sRes.data.services || []).slice(0, 6));
        setPackages((pRes.data.packages || []).slice(0, 3));
        setGallery((gRes.data.gallery || []).slice(0, 6));
      })
      .catch(() => {
        // Gracefully render empty/fallback state on transient network failure
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const mobile = settings?.mobile || '7016948282';
  const altMobile = settings?.alternateMobile || '9265079958';
  const whatsapp = settings?.whatsappNumber || '917016948282';
  const address = settings?.address || 'Khampur Bijhuri, Sultanpur, Uttar Pradesh, India';

  const testimonials = [
    {
      name: 'Rajesh Verma',
      event: t('Wedding Arrangement · Sultanpur', 'विवाह आयोजन · सुल्तानपुर'),
      quote: t(
        'The waterproof pandal and Jaimala stage setup arrived on schedule. Our guests appreciated the clean seating and warm evening lighting.',
        'वाटरप्रूफ पंडाल और जयमाला स्टेज समय पर तैयार हो गया। मेहमानों को साफ-सुथरी बैठने की व्यवस्था और लाइटिंग बहुत पसंद आई।'
      ),
    },
    {
      name: 'Sunita Tiwari',
      event: t('Tilak & Engagement · Bijhuri', 'तिलक व सगाई · बिझुरी'),
      quote: t(
        'ChandraBhan ji coordinated the flower mandap and lighting personally. Everything matched the agreed budget without last-minute surprises.',
        'चन्द्रभान जी ने स्वयं मंडप और लाइटिंग की व्यवस्था संभाली। तय बजट के भीतर पूरा काम समय से पूरा हुआ।'
      ),
    },
    {
      name: 'Anil Nishad',
      event: t('Reception Dinner · Kadipur Road', 'रिसेप्शन डिनर · कादीपुर रोड'),
      quote: t(
        'Well-maintained covered chairs, dining tables, and bright entrance gate lighting made our family reception effortless to host.',
        'कवरयुक्त कुर्सियां, डाइनिंग टेबल और स्वागत द्वार की रोशनी ने हमारे पारिवारिक रिसेप्शन को बेहद व्यवस्थित बना दिया।'
      ),
    },
  ];

  return (
    <div className="bg-[#FFFDF7]">
      {/* Hero Section */}
      <section className="relative min-h-[540px] lg:min-h-[600px] flex items-center overflow-hidden bg-[#2D040E]">
        <SafeImage
          src={settings?.heroBannerUrl || '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg'}
          alt="S.K Tent House wedding pandal and lighting"
          className="absolute inset-0 w-full h-full object-cover"
          fallbackTitle="S.K Tent House"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1A0308]/90 via-[#1A0308]/70 to-[#1A0308]/35" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24 w-full">
          <div className="max-w-2xl space-y-6 text-white">
            <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#F5EBD0]">
              <span>{t('Khampur Bijhuri, Sultanpur, UP', 'खामपुर बिझुरी, सुल्तानपुर, उ.प्र.')}</span>
              <span aria-hidden="true">·</span>
              <span>{t('Proprietor: ChandraBhan Nishad', 'संचालक: चन्द्रभान निषाद')}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white [text-wrap:balance]">
              {language === 'hi' ? settings?.heroTitleHi : settings?.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#F5EBD0]/90 leading-relaxed max-w-xl">
              {language === 'hi' ? settings?.heroSubtitleHi : settings?.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/dashboard/book"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#D4AF37] text-[#1F2937] rounded-lg hover:bg-[#E2C35B] transition-colors whitespace-nowrap"
              >
                {t('Book Now', 'अभी बुक करें')}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={`tel:${mobile}`}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#800020] text-white border border-[#D4AF37]/50 rounded-lg hover:bg-[#990026] transition-colors whitespace-nowrap"
              >
                <Phone className="w-4 h-4" />
                {t('Call Now', 'कॉल करें')}
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-white/10 backdrop-blur-sm text-white border border-white/30 rounded-lg hover:bg-white/20 transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>

            <div className="pt-3 flex flex-wrap items-center gap-4 text-xs text-[#F5EBD0]/85">
              <button
                type="button"
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="underline underline-offset-4 hover:text-[#D4AF37] transition-colors cursor-pointer"
              >
                {language === 'en' ? 'हिन्दी भाषा में पढ़ें' : 'Read in English'}
              </button>
              <span aria-hidden="true">·</span>
              <Link to="/about" className="underline underline-offset-4 hover:text-[#D4AF37] transition-colors">
                {t('About S.K Tent House', 'एस.के टेंट हाउस के बारे में')}
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/login" className="underline underline-offset-4 hover:text-[#D4AF37] transition-colors">
                {t('Customer Login', 'ग्राहक लॉगिन')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Services */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 border-b border-[#E8DCC4] pb-5">
          <div>
            <p className="text-xs font-medium text-[#800020] mb-1">
              {t('Tent House & Decoration Catalogue', 'टेंट और सजावट सेवाएं')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
              {t('Popular Wedding Services', 'प्रमुख वेडिंग सेवाएं')}
            </h2>
          </div>
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:text-[#660019] whitespace-nowrap"
          >
            {t('View All Services', 'सभी सेवाएं देखें')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-80 rounded-xl bg-[#FFF8E7] border border-[#E8DCC4] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {services.map((svc) => (
              <article
                key={svc.id}
                className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
              >
                <div className="aspect-[4/3] bg-[#FFF8E7] overflow-hidden">
                  <SafeImage
                    src={svc.image}
                    alt={svc.name}
                    className="w-full h-full object-cover"
                    fallbackTitle={svc.name}
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="text-xs text-[#6B7280] flex items-center gap-2 mb-1.5">
                    <span>{svc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{svc.isActive ? t('Available', 'उपलब्ध') : t('Unavailable', 'अनुपलब्ध')}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#1F2937] mb-2">
                    {t(svc.name, svc.nameHi)}
                  </h3>
                  <p className="text-sm text-[#4B5563] line-clamp-2 mb-4 flex-1">
                    {t(svc.description, svc.descriptionHi)}
                  </p>
                  <div className="pt-4 border-t border-[#F3ECE0] flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#6B7280] block">{t('Starting from', 'शुरुआती मूल्य')}</span>
                      <span className="font-mono tabular-nums text-base font-semibold text-[#800020]">
                        {formatINR(svc.price)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/services/${svc.id}`}
                        className="px-3 py-2 text-xs font-medium text-[#1F2937] border border-[#D1D5DB] rounded-lg hover:bg-[#FFF8E7] whitespace-nowrap"
                      >
                        {t('Details', 'विवरण')}
                      </Link>
                      <Link
                        to={`/dashboard/book?type=service&id=${svc.id}`}
                        className="px-3.5 py-2 text-xs font-semibold text-white bg-[#800020] rounded-lg hover:bg-[#660019] whitespace-nowrap"
                      >
                        {t('Book Now', 'बुक करें')}
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Featured Packages */}
      <section className="bg-[#FFF8E7] border-y border-[#E8DCC4] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-medium text-[#800020] mb-1">
                {t('Curated Event Bundles · Sample Starting Prices', 'तैयार वेडिंग पैकेज · अनुमानित शुरुआती दरें')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                {t('Featured Wedding Packages', 'लोकप्रिय वेडिंग पैकेज')}
              </h2>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:text-[#660019] whitespace-nowrap"
            >
              {t('Compare All Packages', 'सभी पैकेज देखें')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className="bg-white border border-[#E8DCC4] rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] mb-2">
                    <span>{pkg.tier} {t('Tier', 'श्रेणी')}</span>
                    {pkg.isSamplePrice && <span>{t('Sample Price', 'अनुमानित मूल्य')}</span>}
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#1F2937] mb-2">
                    {t(pkg.name, pkg.nameHi)}
                  </h3>
                  <div className="font-mono tabular-nums text-2xl font-bold text-[#800020] mb-3">
                    {formatINR(pkg.price)}
                  </div>
                  <p className="text-sm text-[#4B5563] mb-5 leading-relaxed">
                    {t(pkg.description, pkg.descriptionHi)}
                  </p>
                  <ul className="space-y-2 mb-6">
                    {pkg.highlights.slice(0, 4).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-sm text-[#374151]">
                        <CheckCircle2 className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/dashboard/book?type=package&id=${pkg.id}`}
                  className="w-full inline-flex items-center justify-center px-4 py-2.5 text-sm font-semibold text-white bg-[#800020] rounded-lg hover:bg-[#660019] transition-colors"
                >
                  {t('Book This Package', 'यह पैकेज बुक करें')}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium text-[#800020]">
              {t('Direct Owner Supervision', 'सीधे संचालक की देखरेख')}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937] [text-wrap:balance]">
              {t('Why Families Choose S.K Tent House', 'एस.के टेंट हाउस क्यों चुनें')}
            </h2>
            <p className="text-sm sm:text-base text-[#4B5563] leading-relaxed">
              {language === 'hi' ? settings?.aboutTextHi : settings?.aboutText}
            </p>
            <Link
              to="/about"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#800020] hover:text-[#660019]"
            >
              {t('Read More About Us', 'हमारे बारे में और जानें')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[
              {
                num: '01',
                title: t('Clean & Well-Maintained Material', 'स्वच्छ और मजबूत टेंट सामग्री'),
                desc: t(
                  'Clean drapes, waterproof pandal covers, sturdy chairs, and freshly washed table linens for every ceremony.',
                  'हर आयोजन के लिए साफ पर्दे, वाटरप्रूफ पंडाल, मजबूत कुर्सियां और धुले हुए टेबल कवर।'
                ),
              },
              {
                num: '02',
                title: t('On-Time Setup Before Rituals', 'समय पर टेंट और स्टेज तैयार'),
                desc: t(
                  'Our local Sultanpur crew arrives ahead of schedule so your mandap and Jaimala stage are ready before guests arrive.',
                  'हमारी स्थानीय टीम समय से पहले पहुंचकर मंडप और जयमाला स्टेज तैयार कर देती है।'
                ),
              },
              {
                num: '03',
                title: t('Transparent Booking & Payment Records', 'स्पष्ट बुकिंग और भुगतान हिसाब'),
                desc: t(
                  'Track your booking status, agreed price, advance paid, and remaining balance directly from your customer account.',
                  'अपने ग्राहक खाते से बुकिंग स्थिति, तय शुल्क, जमा अग्रिम राशि और शेष भुगतान देखें।'
                ),
              },
              {
                num: '04',
                title: t('Complete Package Under One Roof', 'एक ही स्थान पर पूरी व्यवस्था'),
                desc: t(
                  'Tent pandal, Jaimala stage, house lighting, fresh flowers, seating, and sound arranged together seamlessly.',
                  'टेंट पंडाल, जयमाला स्टेज, लाइटिंग, फूल सजावट, सीटिंग और साउंड एक साथ उपलब्ध।'
                ),
              },
            ].map((item) => (
              <div key={item.num} className="p-6 bg-white border border-[#E8DCC4] rounded-xl space-y-2">
                <div className="font-mono text-xs font-semibold text-[#B59024]">{item.num}</div>
                <h3 className="font-display text-lg font-semibold text-[#1F2937]">{item.title}</h3>
                <p className="text-sm text-[#4B5563] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Preview */}
      <section className="bg-[#FFF8E7] border-y border-[#E8DCC4] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-medium text-[#800020] mb-1">
                {t('Decoration Showcase', 'सजावट की झलकियां')}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                {t('Photo Gallery Preview', 'फोटो गैलरी झलक')}
              </h2>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#800020] hover:text-[#660019] whitespace-nowrap"
            >
              {t('Open Full Gallery', 'पूरी गैलरी देखें')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {gallery.map((g) => (
              <Link
                key={g.id}
                to="/gallery"
                className="group bg-white border border-[#E8DCC4] rounded-xl overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#F5EBD0]">
                  <SafeImage
                    src={g.imageUrl}
                    alt={g.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle={g.title}
                  />
                </div>
                <div className="p-4">
                  <span className="text-xs text-[#6B7280] block mb-1">{g.category}</span>
                  <h3 className="text-sm font-semibold text-[#1F2937]">{t(g.title, g.titleHi)}</h3>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="mb-10">
          <p className="text-xs font-medium text-[#800020] mb-1">
            {t('Family Reviews', 'ग्राहक अनुभव')}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
            {t('What Local Families Say', 'स्थानीय परिवारों के विचार')}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((item) => (
            <blockquote key={item.name} className="p-6 bg-white border border-[#E8DCC4] rounded-xl flex flex-col justify-between gap-4">
              <p className="text-sm text-[#374151] leading-relaxed">“{item.quote}”</p>
              <footer className="pt-3 border-t border-[#F3ECE0]">
                <div className="text-sm font-semibold text-[#1F2937]">{item.name}</div>
                <div className="text-xs text-[#6B7280]">{item.event}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Contact Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-[#800020] text-white rounded-2xl p-8 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {t('Planning a Wedding or Family Function?', 'शादी या पारिवारिक कार्यक्रम की योजना बना रहे हैं?')}
            </h2>
            <p className="text-sm sm:text-base text-[#F5EBD0] flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0 text-[#D4AF37]" />
              <span>{address} · Mob: {mobile} / {altMobile}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="px-5 py-3 text-sm font-semibold bg-[#D4AF37] text-[#1F2937] rounded-lg hover:bg-[#E2C35B] transition-colors whitespace-nowrap"
            >
              {t('Send Enquiry', 'संदेश भेजें')}
            </Link>
            <Link
              to="/dashboard/book"
              className="px-5 py-3 text-sm font-semibold bg-white text-[#800020] rounded-lg hover:bg-[#FFF8E7] transition-colors whitespace-nowrap"
            >
              {t('Book Online', 'ऑनलाइन बुक करें')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

import {MapPin, MessageCircle, Phone, UserCheck} from 'lucide-react';
import {Link} from 'react-router-dom';
import {SafeImage} from '../components/SafeImage.tsx';
import {useApp} from '../context/AppContext.tsx';

export function AboutPage() {
  const {settings, t, language} = useApp();

  const businessName = settings?.businessName || 'S.K Tent House';
  const ownerName = settings?.ownerName || 'चन्द्रभान निषाद (ChandraBhan Nishad)';
  const mobile = settings?.mobile || '7016948282';
  const altMobile = settings?.alternateMobile || '9265079958';
  const whatsapp = settings?.whatsappNumber || '917016948282';
  const address = settings?.address || 'Khampur Bijhuri, Sultanpur, Uttar Pradesh, India';

  return (
    <div className="bg-[#FFFDF7] py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-medium text-[#800020]">
              {t('About Us · Sultanpur, Uttar Pradesh', 'हमारे बारे में · सुल्तानपुर, उत्तर प्रदेश')}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937] [text-wrap:balance]">
              {businessName} — {t('Serving Celebrations with Care', 'विश्वास और सम्मान के साथ आयोजन सेवा')}
            </h1>
            <p className="text-base text-[#4B5563] leading-relaxed">
              {language === 'hi' ? settings?.aboutTextHi : settings?.aboutText}
            </p>
            <div className="p-5 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#800020]">
                <UserCheck className="w-4 h-4" />
                <span>{t('Owner & Proprietor', 'संचालक')}</span>
              </div>
              <p className="text-base font-semibold text-[#1F2937]">{ownerName}</p>
              <p className="text-sm text-[#4B5563] flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
                <span>{address}</span>
              </p>
              <p className="text-sm font-mono tabular-nums text-[#374151]">
                {t('Mobile:', 'मोबाइल:')} {mobile} / {altMobile}
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E8DCC4]">
              <SafeImage
                src="/src/assets/images/service_mandap_decoration_1797518313237.jpg"
                alt="Traditional Mandap Decoration by S.K Tent House"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white border border-[#E8DCC4] rounded-xl space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#800020]">
              {t('Our Mission', 'हमारा उद्देश्य')}
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {t(
                'To provide clean, dependable wedding tent, lighting, and stage arrangements at honest local pricing for families in Khampur Bijhuri and nearby areas of Sultanpur.',
                'खामपुर बिझुरी और सुल्तानपुर के आसपास के परिवारों को उचित मूल्य पर स्वच्छ, मजबूत और आकर्षक टेंट, लाइट और स्टेज सेवा देना।'
              )}
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E8DCC4] rounded-xl space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#800020]">
              {t('Quality of Services', 'सेवा की गुणवत्ता')}
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {t(
                'Every tent pandal, Jaimala stage, lighting strand, chair cover, and floral frame is inspected before dispatch so the setup looks dignified throughout your function.',
                'प्रत्येक टेंट, जयमाला स्टेज, लाइट झालर, कुर्सी कवर और फूल सजावट की जांच के बाद ही कार्यक्रम स्थल पर लगाया जाता है।'
              )}
            </p>
          </div>

          <div className="p-6 bg-white border border-[#E8DCC4] rounded-xl space-y-2">
            <h2 className="font-display text-xl font-semibold text-[#800020]">
              {t('Customer Satisfaction', 'ग्राहक संतुष्टि')}
            </h2>
            <p className="text-sm text-[#4B5563] leading-relaxed">
              {t(
                'From initial date enquiry to post-event dismantling, ChandraBhan Nishad and the crew remain directly reachable by phone and WhatsApp.',
                'बुकिंग से लेकर कार्यक्रम समाप्ति तक चन्द्रभान निषाद और हमारी टीम फोन व व्हाट्सएप पर सीधे उपलब्ध रहते हैं।'
              )}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-white border border-[#E8DCC4] rounded-xl">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#1F2937]">
              {t('Ready to discuss your event dates?', 'अपने कार्यक्रम की तारीख तय करने के लिए संपर्क करें')}
            </h3>
            <p className="text-sm text-[#4B5563]">{address}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`tel:${mobile}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]"
            >
              <Phone className="w-4 h-4" />
              {mobile}
            </a>
            <a
              href={`https://wa.me/${whatsapp}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#166534] text-white rounded-lg hover:bg-[#15803d]"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
            <Link
              to="/contact"
              className="px-4 py-2.5 text-sm font-semibold border border-[#800020] text-[#800020] rounded-lg hover:bg-[#FFF8E7]"
            >
              {t('Contact Form', 'संपर्क फॉर्म')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

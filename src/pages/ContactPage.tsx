import {ExternalLink, MapPin, MessageCircle, Phone, Send} from 'lucide-react';
import {useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {useApp} from '../context/AppContext.tsx';
import {api, getApiError} from '../lib/api.ts';

export function ContactPage() {
  const {settings, t} = useApp();
  const [form, setForm] = useState({
    fullName: '',
    mobile: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const ownerName = settings?.ownerName || 'चन्द्रभान निषाद (ChandraBhan Nishad)';
  const mobile = settings?.mobile || '7016948282';
  const altMobile = settings?.alternateMobile || '9265079958';
  const whatsapp = settings?.whatsappNumber || '917016948282';
  const address = settings?.address || 'Khampur Bijhuri, Sultanpur, Uttar Pradesh, India';
  const mapsUrl =
    settings?.googleMapsUrl ||
    'https://www.google.com/maps/search/?api=1&query=Khampur+Bijhuri+Sultanpur+Uttar+Pradesh+India';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) {
      toast.error(t('Please enter a valid 10-digit mobile number.', 'कृपया सही 10 अंकों का मोबाइल नंबर दर्ज करें।'));
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/enquiries', form);
      toast.success(t('Enquiry submitted! We will call you soon.', 'आपका संदेश भेज दिया गया है! हम शीघ्र संपर्क करेंगे।'));
      setSent(true);
      setForm({fullName: '', mobile: '', email: '', subject: '', message: ''});
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-[#FFFDF7] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-10 space-y-2">
          <p className="text-xs font-medium text-[#800020]">{t('Get in Touch', 'संपर्क सूत्र')}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
            {t('Contact S.K Tent House', 'एस.के टेंट हाउस से संपर्क करें')}
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            {t(
              'Call directly, message on WhatsApp, or send your event date enquiry below.',
              'सीधे फोन करें, व्हाट्सएप पर बात करें या नीचे फॉर्म भरकर जानकारी भेजें।'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 bg-white border border-[#E8DCC4] rounded-2xl p-6 space-y-6">
            <div>
              <span className="text-xs font-medium text-[#6B7280] block mb-1">{t('Proprietor', 'संचालक')}</span>
              <h2 className="font-display text-xl font-bold text-[#1F2937]">{ownerName}</h2>
            </div>

            <div className="space-y-3 text-sm text-[#374151]">
              <div>
                <span className="text-xs font-medium text-[#6B7280] block mb-1">{t('Mobile Numbers', 'मोबाइल नंबर')}</span>
                <p className="font-mono tabular-nums font-semibold text-[#1F2937]">{mobile}</p>
                <p className="font-mono tabular-nums font-semibold text-[#1F2937]">{altMobile}</p>
              </div>

              <div>
                <span className="text-xs font-medium text-[#6B7280] block mb-1">{t('Address', 'पता')}</span>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
                  <span>{address}</span>
                </p>
              </div>
            </div>

            <div className="pt-2 space-y-2.5">
              <a
                href={`tel:${mobile}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]"
              >
                <Phone className="w-4 h-4" />
                {t('Call', 'कॉल करें')} {mobile}
              </a>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#166534] text-white rounded-lg hover:bg-[#15803d]"
              >
                <MessageCircle className="w-4 h-4" />
                {t('Chat on WhatsApp', 'व्हाट्सएप चैट')}
              </a>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold border border-[#D1D5DB] text-[#1F2937] rounded-lg hover:bg-[#FFF8E7]"
              >
                <ExternalLink className="w-4 h-4 text-[#800020]" />
                {t('Open Google Maps Location', 'गूगल मैप्स पर देखें')}
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#1F2937] mb-1">
              {t('Send an Enquiry', 'पूछताछ फॉर्म')}
            </h2>
            <p className="text-sm text-[#6B7280] mb-6">
              {t('Share your event date and requirements. No account needed.', 'अपने कार्यक्रम की तारीख और आवश्यकता लिखें।')}
            </p>

            {sent && (
              <div className="mb-6 p-4 bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] rounded-xl text-sm">
                {t('Your enquiry has been saved. ChandraBhan Nishad will contact you shortly.', 'आपकी पूछताछ दर्ज हो गई है। चन्द्रभान निषाद शीघ्र ही आपसे संपर्क करेंगे।')}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    {t('Full Name', 'पूरा नाम')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({...form, fullName: e.target.value})}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    {t('Mobile Number', 'मोबाइल नंबर')} *
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={form.mobile}
                    onChange={(e) => setForm({...form, mobile: e.target.value})}
                    placeholder="10-digit number"
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    {t('Email (Optional)', 'ईमेल (वैकल्पिक)')}
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({...form, email: e.target.value})}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                    {t('Subject', 'विषय')} *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.subject}
                    onChange={(e) => setForm({...form, subject: e.target.value})}
                    placeholder={t('e.g. Wedding Tent for November', 'जैसे: शादी टेंट बुकिंग')}
                    className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  {t('Message', 'संदेश')} *
                </label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({...form, message: e.target.value})}
                  placeholder={t('Share event date, venue village/town, and required services...', 'कार्यक्रम की तारीख, स्थान और आवश्यक सेवाएं लिखें...')}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? t('Sending...', 'भेजा जा रहा है...') : t('Submit Enquiry', 'पूछताछ भेजें')}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

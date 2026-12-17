import {ArrowLeft, CheckCircle2, MessageCircle, Phone} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {SafeImage} from '../components/SafeImage.tsx';
import {formatINR, useApp} from '../context/AppContext.tsx';
import {api} from '../lib/api.ts';
import type {Service} from '../types.ts';

export function ServiceDetailPage() {
  const {id} = useParams();
  const {settings, t} = useApp();
  const [service, setService] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<{service: Service}>(`/services/${id}`)
      .then((res) => setService(res.data.service))
      .catch(() => setService(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="h-96 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl animate-pulse" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">{t('Service not found', 'सेवा उपलब्ध नहीं है')}</h1>
        <Link to="/services" className="inline-flex items-center gap-2 text-sm font-semibold text-[#800020]">
          <ArrowLeft className="w-4 h-4" />
          {t('Back to Services', 'सभी सेवाओं पर लौटें')}
        </Link>
      </div>
    );
  }

  const mobile = settings?.mobile || '7016948282';
  const whatsapp = settings?.whatsappNumber || '917016948282';

  return (
    <div className="bg-[#FFFDF7] py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link
          to="/services"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#4B5563] hover:text-[#800020] mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('All Services', 'सभी सेवाएं')}
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#E8DCC4] bg-[#FFF8E7]">
              <SafeImage
                src={service.image}
                alt={service.name}
                className="w-full h-full object-cover"
                fallbackTitle={service.name}
              />
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-6">
            <div>
              <div className="text-xs text-[#6B7280] flex items-center gap-2 mb-2">
                <span>{service.category}</span>
                <span aria-hidden="true">·</span>
                <span>{service.isActive ? t('Available for Booking', 'बुकिंग के लिए उपलब्ध') : t('Currently Unavailable', 'वर्तमान में अनुपलब्ध')}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{t('Capacity:', 'उपलब्ध सेट:')} {service.capacity}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
                {t(service.name, service.nameHi)}
              </h1>
            </div>

            <div className="py-4 border-y border-[#F3ECE0]">
              <span className="text-xs text-[#6B7280] block mb-1">{t('Starting Price (1 Day Base Rate)', 'शुरुआती मूल्य (1 दिन आधार दर)')}</span>
              <div className="font-mono tabular-nums text-3xl font-bold text-[#800020]">
                {formatINR(service.price)}
              </div>
              <p className="text-xs text-[#6B7280] mt-1">
                {t('Additional consecutive event days are calculated at 50% per extra day.', 'अतिरिक्त दिनों के लिए प्रति दिन 50% दर से गणना की जाती है।')}
              </p>
            </div>

            <p className="text-sm sm:text-base text-[#374151] leading-relaxed">
              {t(service.description, service.descriptionHi)}
            </p>

            {service.features.length > 0 && (
              <div className="space-y-2.5">
                <h2 className="text-sm font-semibold text-[#1F2937]">{t('Included Features', 'शामिल सुविधाएं')}</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {service.features.map((feat, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-[#374151]">
                      <CheckCircle2 className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                to={`/dashboard/book?type=service&id=${service.id}`}
                className="flex-1 min-w-[180px] inline-flex items-center justify-center px-6 py-3 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] transition-colors"
              >
                {t('Book This Service', 'यह सेवा बुक करें')}
              </Link>
              <a
                href={`tel:${mobile}`}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold border border-[#D1D5DB] text-[#1F2937] rounded-lg hover:bg-[#FFF8E7]"
              >
                <Phone className="w-4 h-4 text-[#800020]" />
                {t('Call', 'कॉल')}
              </a>
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(`Hello S.K Tent House, I want to enquire about ${service.name}`)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold bg-[#166534] text-white rounded-lg hover:bg-[#15803d]"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

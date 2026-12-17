import {Search} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import {SafeImage} from '../components/SafeImage.tsx';
import {formatINR, useApp} from '../context/AppContext.tsx';
import {api} from '../lib/api.ts';
import type {Service} from '../types.ts';

export function ServicesPage() {
  const {t} = useApp();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get<{services: Service[]}>('/services')
      .then((res) => setServices(res.data.services || []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(services.map((s) => s.category)));
    return ['All', ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    return services.filter((s) => {
      const catOk = category === 'All' || s.category === category;
      const q = search.trim().toLowerCase();
      const qOk =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.nameHi.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [services, category, search]);

  return (
    <div className="bg-[#FFFDF7] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-xs font-medium text-[#800020]">{t('Dynamic Service Catalogue', 'उपलब्ध सेवाएं')}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
            {t('Tent House & Decoration Services', 'टेंट हाउस और सजावट सेवाएं')}
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            {t(
              'Browse our wedding tent, Jaimala stage, lighting, floral, and event seating services. Prices shown are starting rates.',
              'शादी टेंट, जयमाला स्टेज, लाइटिंग, फूल सजावट और सीटिंग सेवाओं की जानकारी और शुरुआती मूल्य देखें।'
            )}
          </p>
        </div>

        {/* Search and Category Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#FFF8E7] border border-[#E8DCC4] rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  category === cat
                    ? 'bg-[#800020] text-white'
                    : 'text-[#374151] hover:text-[#800020]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Search services...', 'सेवा खोजें...')}
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center bg-white border border-[#E8DCC4] rounded-xl">
            <p className="text-base font-medium text-[#1F2937] mb-2">{t('No matching services found', 'कोई सेवा नहीं मिली')}</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
              className="px-4 py-2 text-sm font-semibold text-[#800020] border border-[#800020] rounded-lg hover:bg-[#FFF8E7]"
            >
              {t('Show All Services', 'सभी सेवाएं दिखाएं')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {filtered.map((svc) => (
              <article key={svc.id} className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden flex flex-col">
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
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{svc.capacity} {t('units', 'सेट')}</span>
                  </div>
                  <h2 className="font-display text-lg font-semibold text-[#1F2937] mb-2">
                    {t(svc.name, svc.nameHi)}
                  </h2>
                  <p className="text-sm text-[#4B5563] line-clamp-3 mb-4 flex-1">
                    {t(svc.description, svc.descriptionHi)}
                  </p>
                  <div className="pt-4 border-t border-[#F3ECE0] flex items-center justify-between gap-3">
                    <div>
                      <span className="text-xs text-[#6B7280] block">{t('Starting price', 'शुरुआती मूल्य')}</span>
                      <span className="font-mono tabular-nums text-base font-semibold text-[#800020]">
                        {formatINR(svc.price)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/services/${svc.id}`}
                        className="px-3 py-2 text-xs font-medium text-[#1F2937] border border-[#D1D5DB] rounded-lg hover:bg-[#FFF8E7] whitespace-nowrap"
                      >
                        {t('View Details', 'विवरण देखें')}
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
      </div>
    </div>
  );
}

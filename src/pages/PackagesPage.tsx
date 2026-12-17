import {CheckCircle2, Info} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {SafeImage} from '../components/SafeImage.tsx';
import {formatINR, useApp} from '../context/AppContext.tsx';
import {api} from '../lib/api.ts';
import type {PackageItem} from '../types.ts';

export function PackagesPage() {
  const {t} = useApp();
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{packages: PackageItem[]}>('/packages')
      .then((res) => setPackages(res.data.packages || []))
      .catch(() => setPackages([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-[#FFFDF7] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-xs font-medium text-[#800020]">{t('Event Bundles', 'तैयार वेडिंग पैकेज')}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
            {t('Wedding & Event Packages', 'शादी और कार्यक्रम पैकेज')}
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            {t(
              'Choose from Basic, Standard, or Premium packages. All prices listed below are editable sample starting prices; final pricing is confirmed based on venue size and guest count.',
              'बेसिक, स्टैंडर्ड या प्रीमियम पैकेज चुनें। नीचे दिए गए मूल्य अनुमानित शुरुआती मूल्य हैं, जिन्हें एडमिन आवश्यकतानुसार बदल सकते हैं।'
            )}
          </p>
        </div>

        <div className="mb-8 p-4 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl flex items-start gap-3 text-sm text-[#4B5563]">
          <Info className="w-5 h-5 text-[#800020] shrink-0 mt-0.5" />
          <span>
            {t(
              'Sample Price Notice: Package rates shown here are sample starting estimates for demonstration and initial booking estimates. S.K Tent House confirms the final agreed price after reviewing event requirements.',
              'अनुमानित मूल्य सूचना: यहां दिखाए गए पैकेज मूल्य शुरुआती अनुमान हैं। कार्यक्रम की आवश्यकताओं के अनुसार अंतिम तय राशि एडमिन द्वारा कन्फर्म की जाती है।'
            )}
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-[460px] bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : packages.length === 0 ? (
          <div className="p-12 text-center bg-white border border-[#E8DCC4] rounded-xl">
            <p className="text-base text-[#4B5563]">{t('No packages available right now.', 'अभी कोई पैकेज उपलब्ध नहीं है।')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
            {packages.map((pkg) => (
              <article key={pkg.id} className="bg-white border border-[#E8DCC4] rounded-2xl overflow-hidden flex flex-col">
                <div className="aspect-[16/10] bg-[#FFF8E7] overflow-hidden">
                  <SafeImage
                    src={pkg.image}
                    alt={pkg.name}
                    className="w-full h-full object-cover"
                    fallbackTitle={pkg.name}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B7280] mb-1.5">
                      <span>{pkg.tier} {t('Package', 'पैकेज')}</span>
                      {pkg.isSamplePrice && <span>{t('Sample / Demo Price', 'अनुमानित मूल्य')}</span>}
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#1F2937] mb-2">
                      {t(pkg.name, pkg.nameHi)}
                    </h2>
                    <div className="font-mono tabular-nums text-2xl font-bold text-[#800020] mb-3">
                      {formatINR(pkg.price)}
                    </div>
                    <p className="text-sm text-[#4B5563] leading-relaxed mb-5">
                      {t(pkg.description, pkg.descriptionHi)}
                    </p>

                    {pkg.includedServices && pkg.includedServices.length > 0 && (
                      <div className="mb-4 pb-4 border-b border-[#F3ECE0]">
                        <div className="text-xs font-semibold text-[#1F2937] mb-2">
                          {t('Included Services', 'शामिल सेवाएं')}
                        </div>
                        <p className="text-xs text-[#4B5563] leading-relaxed">
                          {pkg.includedServices.map((s) => t(s.name, s.nameHi)).join(' · ')}
                        </p>
                      </div>
                    )}

                    <ul className="space-y-2 mb-6">
                      {pkg.highlights.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm text-[#374151]">
                          <CheckCircle2 className="w-4 h-4 text-[#800020] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    to={`/dashboard/book?type=package&id=${pkg.id}`}
                    className="w-full inline-flex items-center justify-center px-5 py-3 text-sm font-semibold text-white bg-[#800020] rounded-lg hover:bg-[#660019] transition-colors"
                  >
                    {t('Book Package', 'पैकेज बुक करें')}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

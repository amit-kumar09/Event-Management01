import {X} from 'lucide-react';
import {useEffect, useMemo, useState} from 'react';
import {SafeImage} from '../components/SafeImage.tsx';
import {useApp} from '../context/AppContext.tsx';
import {api} from '../lib/api.ts';
import type {GalleryItem} from '../types.ts';

export function GalleryPage() {
  const {t} = useApp();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [preview, setPreview] = useState<GalleryItem | null>(null);

  useEffect(() => {
    api
      .get<{gallery: GalleryItem[]}>('/gallery')
      .then((res) => setItems(res.data.gallery || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const cats = Array.from(new Set(items.map((i) => i.category)));
    return ['All', ...cats];
  }, [items]);

  const filtered = useMemo(() => {
    if (category === 'All') return items;
    return items.filter((i) => i.category === category);
  }, [items, category]);

  return (
    <div className="bg-[#FFFDF7] py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mb-8 space-y-2">
          <p className="text-xs font-medium text-[#800020]">{t('Event Photography', 'फोटो गैलरी')}</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937]">
            {t('Decoration & Tent Gallery', 'टेंट और सजावट गैलरी')}
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            {t(
              'Explore wedding tents, Jaimala stages, lighting setups, and mandap decorations managed directly in our gallery.',
              'वेडिंग टेंट, जयमाला स्टेज, लाइटिंग और मंडप सजावट की तस्वीरें देखें।'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#FFF8E7] border border-[#E8DCC4] rounded-lg w-fit mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-[#800020] text-white'
                  : 'text-[#374151] hover:text-[#800020]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="aspect-[4/3] bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center bg-white border border-[#E8DCC4] rounded-xl text-[#4B5563]">
            {t('No photos in this category yet.', 'इस श्रेणी में अभी कोई फोटो नहीं है।')}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreview(item)}
                className="text-left group bg-white border border-[#E8DCC4] rounded-xl overflow-hidden focus-visible:outline-2 focus-visible:outline-[#800020]"
              >
                <div className="aspect-[4/3] overflow-hidden bg-[#FFF8E7]">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    fallbackTitle={item.title}
                  />
                </div>
                <div className="p-4">
                  <span className="text-xs text-[#6B7280] block mb-0.5">{item.category}</span>
                  <h2 className="text-sm font-semibold text-[#1F2937]">{t(item.title, item.titleHi)}</h2>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {preview && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreview(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-4xl w-full overflow-hidden shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8DCC4]">
              <div>
                <span className="text-xs text-[#6B7280] block">{preview.category}</span>
                <h3 className="font-display text-lg font-semibold text-[#1F2937]">
                  {t(preview.title, preview.titleHi)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="p-2 rounded-lg text-[#4B5563] hover:bg-[#FFF8E7]"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="max-h-[75vh] bg-[#1F2937] flex items-center justify-center">
              <SafeImage
                src={preview.imageUrl}
                alt={preview.title}
                className="max-h-[75vh] w-auto object-contain"
                fallbackTitle={preview.title}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

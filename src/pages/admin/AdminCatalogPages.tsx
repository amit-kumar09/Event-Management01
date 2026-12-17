import {Edit2, Plus, Trash2, X} from 'lucide-react';
import {useCallback, useEffect, useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {SafeImage} from '../../components/SafeImage.tsx';
import {formatINR} from '../../context/AppContext.tsx';
import {api, getApiError} from '../../lib/api.ts';
import type {PackageItem, Service} from '../../types.ts';

export function AdminServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: '',
    nameHi: '',
    category: 'Wedding Tent',
    description: '',
    descriptionHi: '',
    price: '',
    capacity: '3',
    features: '',
    image: '',
    isActive: true,
  });

  const loadServices = useCallback(() => {
    setLoading(true);
    api
      .get<{services: Service[]}>('/services', {params: {all: 'true'}})
      .then((res) => setServices(res.data.services || []))
      .catch(() => setServices([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  function openCreate() {
    setEditing(null);
    setImageFile(null);
    setForm({
      name: '',
      nameHi: '',
      category: 'Wedding Tent',
      description: '',
      descriptionHi: '',
      price: '10000',
      capacity: '3',
      features: '',
      image: '/src/assets/images/hero_royal_wedding_tent_1797518311732.jpg',
      isActive: true,
    });
    setModalOpen(true);
  }

  function openEdit(svc: Service) {
    setEditing(svc);
    setImageFile(null);
    setForm({
      name: svc.name,
      nameHi: svc.nameHi,
      category: svc.category,
      description: svc.description,
      descriptionHi: svc.descriptionHi,
      price: String(svc.price),
      capacity: String(svc.capacity),
      features: svc.features.join(', '),
      image: svc.image,
      isActive: svc.isActive,
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('nameHi', form.nameHi);
      fd.append('category', form.category);
      fd.append('description', form.description);
      fd.append('descriptionHi', form.descriptionHi);
      fd.append('price', form.price);
      fd.append('capacity', form.capacity);
      fd.append('features', form.features);
      fd.append('image', form.image);
      fd.append('isActive', String(form.isActive));
      if (imageFile) fd.append('imageFile', imageFile);

      if (editing) {
        await api.put(`/services/${editing.id}`, fd);
        toast.success('Service updated!');
      } else {
        await api.post('/services', fd);
        toast.success('Service added!');
      }
      setModalOpen(false);
      loadServices();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function toggleActive(svc: Service) {
    try {
      await api.put(`/services/${svc.id}`, {isActive: !svc.isActive});
      toast.success(svc.isActive ? 'Service deactivated' : 'Service activated');
      loadServices();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function handleDelete(svc: Service) {
    try {
      const res = await api.delete<{message: string}>(`/services/${svc.id}`);
      toast.success(res.data.message);
      loadServices();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">Manage Services</h1>
          <p className="text-sm text-[#6B7280]">Add, edit, upload images, update pricing, or archive tent & decoration services.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]"
        >
          <Plus className="w-4 h-4" />
          Add Service
        </button>
      </div>

      <div className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-14 bg-[#FFF8E7] rounded animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8E7] text-xs font-semibold text-[#4B5563] border-b border-[#E8DCC4]">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Price</th>
                  <th className="px-4 py-3 text-right">Capacity</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {services.map((svc) => (
                  <tr key={svc.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-9 rounded overflow-hidden bg-[#FFF8E7] shrink-0">
                          <SafeImage src={svc.image} alt={svc.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <div className="font-semibold text-[#1F2937]">{svc.name}</div>
                          <div className="text-xs text-[#6B7280]">{svc.nameHi}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#4B5563]">{svc.category}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">{formatINR(svc.price)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{svc.capacity}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleActive(svc)}
                        className={`text-xs font-semibold ${svc.isActive ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}
                      >
                        {svc.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(svc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[#D1D5DB] rounded-md hover:bg-[#FFF8E7]"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(svc)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] border border-red-200 rounded-md hover:bg-red-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <h2 className="font-display text-xl font-bold text-[#1F2937]">{editing ? 'Edit Service' : 'Add Service'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Service Name (English) *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Service Name (Hindi)</label>
                  <input type="text" value={form.nameHi} onChange={(e) => setForm({...form, nameHi: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <input type="text" required value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (₹) *</label>
                  <input type="number" required min={0} value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Capacity (Units) *</label>
                  <input type="number" required min={1} value={form.capacity} onChange={(e) => setForm({...form, capacity: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description (English) *</label>
                <textarea rows={2} required value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description (Hindi)</label>
                <textarea rows={2} value={form.descriptionHi} onChange={(e) => setForm({...form, descriptionHi: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Features (comma separated)</label>
                <input type="text" value={form.features} onChange={(e) => setForm({...form, features: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Upload New Image</label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Or Image Path / URL</label>
                  <input type="text" value={form.image} onChange={(e) => setForm({...form, image: e.target.value})} className="w-full px-3 py-2 text-xs border border-[#D1D5DB] rounded-lg" />
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({...form, isActive: e.target.checked})} />
                <span>Active on public website</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-[#D1D5DB] rounded-lg">Cancel</button>
                <button type="submit" className="px-5 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]">Save Service</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminPackagesPage() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PackageItem | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState({
    name: '',
    nameHi: '',
    tier: 'Standard',
    price: '',
    isSamplePrice: true,
    description: '',
    descriptionHi: '',
    includedServiceIds: [] as number[],
    highlights: '',
    image: '',
    isActive: true,
  });

  const loadAll = useCallback(() => {
    setLoading(true);
    Promise.all([
      api.get<{packages: PackageItem[]}>('/packages', {params: {all: 'true'}}),
      api.get<{services: Service[]}>('/services', {params: {all: 'true'}}),
    ])
      .then(([pRes, sRes]) => {
        setPackages(pRes.data.packages || []);
        setServices(sRes.data.services || []);
      })
      .catch(() => {
        setPackages([]);
        setServices([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function openCreate() {
    setEditing(null);
    setImageFile(null);
    setForm({
      name: '',
      nameHi: '',
      tier: 'Standard',
      price: '35000',
      isSamplePrice: true,
      description: '',
      descriptionHi: '',
      includedServiceIds: [],
      highlights: '',
      image: '/src/assets/images/service_jaimala_stage_1797518311057.jpg',
      isActive: true,
    });
    setModalOpen(true);
  }

  function openEdit(pkg: PackageItem) {
    setEditing(pkg);
    setImageFile(null);
    setForm({
      name: pkg.name,
      nameHi: pkg.nameHi,
      tier: pkg.tier,
      price: String(pkg.price),
      isSamplePrice: pkg.isSamplePrice,
      description: pkg.description,
      descriptionHi: pkg.descriptionHi,
      includedServiceIds: pkg.includedServiceIds || [],
      highlights: (pkg.highlights || []).join('\n'),
      image: pkg.image,
      isActive: pkg.isActive,
    });
    setModalOpen(true);
  }

  function toggleServiceId(id: number) {
    setForm((prev) => ({
      ...prev,
      includedServiceIds: prev.includedServiceIds.includes(id)
        ? prev.includedServiceIds.filter((x) => x !== id)
        : [...prev.includedServiceIds, id],
    }));
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('nameHi', form.nameHi);
      fd.append('tier', form.tier);
      fd.append('price', form.price);
      fd.append('isSamplePrice', String(form.isSamplePrice));
      fd.append('description', form.description);
      fd.append('descriptionHi', form.descriptionHi);
      fd.append('includedServiceIds', JSON.stringify(form.includedServiceIds));
      fd.append('highlights', form.highlights);
      fd.append('image', form.image);
      fd.append('isActive', String(form.isActive));
      if (imageFile) fd.append('imageFile', imageFile);

      if (editing) {
        await api.put(`/packages/${editing.id}`, fd);
        toast.success('Package updated!');
      } else {
        await api.post('/packages', fd);
        toast.success('Package created!');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function handleArchive(pkg: PackageItem) {
    try {
      const res = await api.delete<{message: string}>(`/packages/${pkg.id}`);
      toast.success(res.data.message);
      loadAll();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">Manage Packages</h1>
          <p className="text-sm text-[#6B7280]">Edit package prices, included services, highlights, and active status.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]"
        >
          <Plus className="w-4 h-4" />
          Add Package
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 bg-[#FFF8E7] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white border border-[#E8DCC4] rounded-xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs text-[#6B7280] mb-1">
                  <span>{pkg.tier}</span>
                  <span className={pkg.isActive ? 'text-[#15803D] font-semibold' : 'text-[#B91C1C] font-semibold'}>
                    {pkg.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#1F2937]">{pkg.name}</h2>
                <div className="font-mono tabular-nums text-xl font-bold text-[#800020] my-1">
                  {formatINR(pkg.price)} {pkg.isSamplePrice && <span className="text-xs font-sans font-normal text-[#6B7280]">(Sample)</span>}
                </div>
                <p className="text-xs text-[#4B5563] line-clamp-3">{pkg.description}</p>
              </div>
              <div className="flex items-center gap-2 pt-3 border-t border-[#F3ECE0]">
                <button type="button" onClick={() => openEdit(pkg)} className="flex-1 py-2 text-xs font-semibold border border-[#D1D5DB] rounded-lg hover:bg-[#FFF8E7]">
                  Edit Package
                </button>
                <button type="button" onClick={() => handleArchive(pkg)} className="px-3 py-2 text-xs font-semibold text-[#B91C1C] border border-red-200 rounded-lg hover:bg-red-50">
                  Archive
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <h2 className="font-display text-xl font-bold text-[#1F2937]">{editing ? 'Edit Package' : 'Add Package'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Package Name *</label>
                  <input type="text" required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Package Name (Hindi)</label>
                  <input type="text" value={form.nameHi} onChange={(e) => setForm({...form, nameHi: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Tier</label>
                  <input type="text" value={form.tier} onChange={(e) => setForm({...form, tier: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Price (₹) *</label>
                  <input type="number" required min={0} value={form.price} onChange={(e) => setForm({...form, price: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Description *</label>
                <textarea rows={2} required value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Included Services</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 bg-[#FFF8E7] border border-[#E8DCC4] rounded-lg max-h-40 overflow-y-auto">
                  {services.map((s) => (
                    <label key={s.id} className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={form.includedServiceIds.includes(s.id)}
                        onChange={() => toggleServiceId(s.id)}
                      />
                      <span>{s.name}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Highlights (one per line)</label>
                <textarea rows={3} value={form.highlights} onChange={(e) => setForm({...form, highlights: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Upload Image</label>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setImageFile(e.target.files?.[0] || null)} className="text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Or Image Path / URL</label>
                  <input type="text" value={form.image} onChange={(e) => setForm({...form, image: e.target.value})} className="w-full px-3 py-2 text-xs border border-[#D1D5DB] rounded-lg" />
                </div>
              </div>
              <div className="flex flex-wrap gap-4">
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isSamplePrice} onChange={(e) => setForm({...form, isSamplePrice: e.target.checked})} />
                  <span>Mark as Sample Price</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({...form, isActive: e.target.checked})} />
                  <span>Active on public website</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-[#D1D5DB] rounded-lg">Cancel</button>
                <button type="submit" className="px-5 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]">Save Package</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

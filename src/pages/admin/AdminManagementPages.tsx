import {Edit2, Plus, Search, Trash2, X} from 'lucide-react';
import {useCallback, useEffect, useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {SafeImage} from '../../components/SafeImage.tsx';
import {BookingStatusLabel} from '../../components/StatusText.tsx';
import {formatINR, useApp} from '../../context/AppContext.tsx';
import {api, getApiError} from '../../lib/api.ts';
import type {Booking, Enquiry, GalleryItem, WebsiteSettings} from '../../types.ts';

interface CustomerRow {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  address: string;
  isActive: boolean;
  bookingCount: number;
  totalPaid: number;
  createdAt: string;
}

export function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [historyModal, setHistoryModal] = useState<{customer: CustomerRow; bookings: Booking[]} | null>(null);

  const loadCustomers = useCallback(() => {
    setLoading(true);
    api
      .get<{customers: CustomerRow[]}>('/admin/customers', {params: {search: search || undefined}})
      .then((res) => setCustomers(res.data.customers || []))
      .catch(() => setCustomers([]))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  async function toggleStatus(c: CustomerRow) {
    try {
      await api.patch(`/admin/customers/${c.id}/status`, {isActive: !c.isActive});
      toast.success(c.isActive ? 'Customer account deactivated.' : 'Customer account activated.');
      loadCustomers();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function viewHistory(c: CustomerRow) {
    try {
      const res = await api.get<{bookings: Booking[]}>(`/admin/customers/${c.id}/bookings`);
      setHistoryModal({customer: c, bookings: res.data.bookings || []});
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Manage Customers</h1>
        <p className="text-sm text-[#6B7280]">Search registered customers, view booking history, and manage account access.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, mobile, or email..."
          className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-lg"
        />
      </div>

      <div className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-[#FFF8E7] rounded animate-pulse" />
            ))}
          </div>
        ) : customers.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">No registered customers found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8E7] text-xs font-semibold text-[#4B5563] border-b border-[#E8DCC4]">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3 text-right">Bookings</th>
                  <th className="px-4 py-3 text-right">Total Paid</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#1F2937]">{c.fullName}</div>
                      <div className="text-xs text-[#6B7280]">{c.email}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{c.mobile}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{c.bookingCount}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">{formatINR(c.totalPaid)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold ${c.isActive ? 'text-[#15803D]' : 'text-[#B91C1C]'}`}>
                        {c.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => viewHistory(c)}
                        className="px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] rounded-md hover:bg-[#FFF8E7]"
                      >
                        History
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(c)}
                        className="px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] rounded-md hover:bg-[#FFF8E7]"
                      >
                        {c.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {historyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setHistoryModal(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#1F2937]">{historyModal.customer.fullName}</h2>
                <p className="text-xs text-[#6B7280]">{historyModal.customer.mobile} · {historyModal.customer.email}</p>
              </div>
              <button type="button" onClick={() => setHistoryModal(null)} className="p-1.5"><X className="w-5 h-5" /></button>
            </div>
            {historyModal.bookings.length === 0 ? (
              <p className="text-sm text-[#6B7280]">No bookings placed by this customer yet.</p>
            ) : (
              <div className="divide-y divide-[#F3ECE0]">
                {historyModal.bookings.map((b) => (
                  <div key={b.id} className="py-3 flex items-center justify-between gap-4 text-sm">
                    <div>
                      <div className="font-mono text-xs text-[#6B7280]">{b.bookingCode} · {b.eventStartDate}</div>
                      <div className="font-semibold text-[#1F2937]">{b.bookedItemName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-semibold">{formatINR(b.totalAmount)}</div>
                      <BookingStatusLabel status={b.bookingStatus} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminGalleryPage() {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<GalleryItem | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [form, setForm] = useState({title: '', titleHi: '', category: 'Wedding Decoration', imageUrl: '', displayOrder: '0'});

  const loadGallery = useCallback(() => {
    setLoading(true);
    api
      .get<{gallery: GalleryItem[]}>('/gallery')
      .then((res) => setItems(res.data.gallery || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  function openNew() {
    setEditing(null);
    setFile(null);
    setForm({title: '', titleHi: '', category: 'Wedding Decoration', imageUrl: '', displayOrder: String(items.length + 1)});
    setModalOpen(true);
  }

  function openEdit(item: GalleryItem) {
    setEditing(item);
    setFile(null);
    setForm({
      title: item.title,
      titleHi: item.titleHi,
      category: item.category,
      imageUrl: item.imageUrl,
      displayOrder: String(item.displayOrder),
    });
    setModalOpen(true);
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    try {
      const fd = new FormData();
      fd.append('title', form.title);
      fd.append('titleHi', form.titleHi);
      fd.append('category', form.category);
      fd.append('imageUrl', form.imageUrl);
      fd.append('displayOrder', form.displayOrder);
      if (file) fd.append('imageFile', file);

      if (editing) {
        await api.put(`/gallery/${editing.id}`, fd);
        toast.success('Gallery photo updated!');
      } else {
        await api.post('/gallery', fd);
        toast.success('Photo uploaded to gallery!');
      }
      setModalOpen(false);
      loadGallery();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function handleDelete(id: number) {
    try {
      await api.delete(`/gallery/${id}`);
      toast.success('Gallery photo deleted.');
      loadGallery();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">Manage Gallery</h1>
          <p className="text-sm text-[#6B7280]">Upload decoration photos, edit categories, and control display order.</p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]"
        >
          <Plus className="w-4 h-4" />
          Upload Photo
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="aspect-[4/3] bg-[#FFF8E7] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item.id} className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden flex flex-col">
              <div className="aspect-[4/3] bg-[#FFF8E7]">
                <SafeImage src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <div className="text-xs text-[#6B7280] flex justify-between">
                    <span>{item.category}</span>
                    <span className="font-mono">Order #{item.displayOrder}</span>
                  </div>
                  <h2 className="text-sm font-semibold text-[#1F2937] mt-0.5">{item.title}</h2>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#F3ECE0]">
                  <button type="button" onClick={() => openEdit(item)} className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 text-xs font-medium border border-[#D1D5DB] rounded-md hover:bg-[#FFF8E7]">
                    <Edit2 className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button type="button" onClick={() => handleDelete(item.id)} className="inline-flex items-center justify-center gap-1 px-3 py-1.5 text-xs font-medium text-[#B91C1C] border border-red-200 rounded-md hover:bg-red-50">
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <h2 className="font-display text-xl font-bold">{editing ? 'Edit Gallery Item' : 'Upload Gallery Photo'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1.5"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Photo Title *</label>
                <input type="text" required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Photo Title (Hindi)</label>
                <input type="text" value={form.titleHi} onChange={(e) => setForm({...form, titleHi: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category *</label>
                  <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg bg-white">
                    <option value="Wedding Tent">Wedding Tent</option>
                    <option value="Wedding Decoration">Wedding Decoration</option>
                    <option value="Lighting">Lighting</option>
                    <option value="Stage Decoration">Stage Decoration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Display Order</label>
                  <input type="number" min={0} value={form.displayOrder} onChange={(e) => setForm({...form, displayOrder: e.target.value})} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Upload Image (JPG/PNG/WebP)</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} className="text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Or Image URL</label>
                <input type="text" value={form.imageUrl} onChange={(e) => setForm({...form, imageUrl: e.target.value})} className="w-full px-3 py-2 text-xs border border-[#D1D5DB] rounded-lg" />
              </div>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm border border-[#D1D5DB] rounded-lg">Cancel</button>
                <button type="submit" className="px-5 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg">Save Photo</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [replyNote, setReplyNote] = useState('');

  const loadEnquiries = useCallback(() => {
    setLoading(true);
    api
      .get<{enquiries: Enquiry[]}>('/admin/enquiries', {
        params: {
          search: search || undefined,
          status: statusFilter !== 'All' ? statusFilter : undefined,
        },
      })
      .then((res) => setEnquiries(res.data.enquiries || []))
      .catch(() => setEnquiries([]))
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => {
    loadEnquiries();
  }, [loadEnquiries]);

  async function updateEnquiry(id: number, status: 'Pending' | 'Replied' | 'Resolved') {
    try {
      await api.patch(`/admin/enquiries/${id}/status`, {status, adminReplyNote: replyNote});
      toast.success(`Marked as ${status}`);
      setSelected(null);
      loadEnquiries();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function removeEnquiry(id: number) {
    try {
      await api.delete(`/admin/enquiries/${id}`);
      toast.success('Enquiry deleted.');
      loadEnquiries();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Manage Enquiries</h1>
        <p className="text-sm text-[#6B7280]">Review contact form enquiries from visitors and mark follow-up status.</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, mobile, subject..."
            className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-[#D1D5DB] rounded-lg"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg bg-white"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Replied">Replied</option>
          <option value="Resolved">Resolved</option>
        </select>
      </div>

      <div className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-[#FFF8E7] rounded animate-pulse" />
            ))}
          </div>
        ) : enquiries.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">No enquiries found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8E7] text-xs font-semibold text-[#4B5563] border-b border-[#E8DCC4]">
                <tr>
                  <th className="px-4 py-3">Visitor</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {enquiries.map((eq) => (
                  <tr key={eq.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[#1F2937]">{eq.fullName}</div>
                      <div className="text-xs font-mono text-[#6B7280]">{eq.mobile}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1F2937]">{eq.subject}</div>
                      <div className="text-xs text-[#6B7280] line-clamp-1">{eq.message}</div>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-[#800020]">{eq.status}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#6B7280]">{eq.createdAt.slice(0, 10)}</td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(eq);
                          setReplyNote(eq.adminReplyNote || '');
                        }}
                        className="px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] rounded-md hover:bg-[#FFF8E7]"
                      >
                        View
                      </button>
                      <button
                        type="button"
                        onClick={() => removeEnquiry(eq.id)}
                        className="px-2.5 py-1.5 text-xs font-medium text-[#B91C1C] border border-red-200 rounded-md hover:bg-red-50"
                      >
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

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <div>
                <h2 className="font-display text-xl font-bold">{selected.subject}</h2>
                <p className="text-xs text-[#6B7280]">{selected.fullName} · {selected.mobile} {selected.email ? `· ${selected.email}` : ''}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-sm text-[#374151] bg-[#FFF8E7] p-4 rounded-xl border border-[#E8DCC4]">{selected.message}</p>
            <div>
              <label className="block text-xs font-semibold mb-1">Admin Follow-up Note</label>
              <textarea rows={2} value={replyNote} onChange={(e) => setReplyNote(e.target.value)} className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
            </div>
            <div className="flex flex-wrap gap-2 justify-end">
              <button type="button" onClick={() => updateEnquiry(selected.id, 'Pending')} className="px-3 py-2 text-xs font-semibold border border-[#D1D5DB] rounded-lg">Pending</button>
              <button type="button" onClick={() => updateEnquiry(selected.id, 'Replied')} className="px-3 py-2 text-xs font-semibold bg-[#D4AF37] text-[#1F2937] rounded-lg">Mark Replied</button>
              <button type="button" onClick={() => updateEnquiry(selected.id, 'Resolved')} className="px-3 py-2 text-xs font-semibold bg-[#15803D] text-white rounded-lg">Mark Resolved</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminSettingsPage() {
  const {settings, refreshSettings} = useApp();
  const [form, setForm] = useState<WebsiteSettings | null>(settings);
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  if (!form) return null;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k !== 'id' && v !== null && v !== undefined) {
          fd.append(k, String(v));
        }
      });
      if (heroFile) fd.append('heroBannerFile', heroFile);
      await api.put('/admin/settings', fd);
      await refreshSettings();
      setHeroFile(null);
      toast.success('Website settings updated across public website!');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Website Settings</h1>
        <p className="text-sm text-[#6B7280]">Update business contact details, hero banner, and homepage text shown on the public site.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Business Name</label>
            <input type="text" required value={form.businessName} onChange={(e) => setForm({...form, businessName: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Owner Name</label>
            <input type="text" required value={form.ownerName} onChange={(e) => setForm({...form, ownerName: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Primary Mobile</label>
            <input type="text" required value={form.mobile} onChange={(e) => setForm({...form, mobile: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Alternate Mobile</label>
            <input type="text" required value={form.alternateMobile} onChange={(e) => setForm({...form, alternateMobile: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Number (with 91)</label>
            <input type="text" required value={form.whatsappNumber} onChange={(e) => setForm({...form, whatsappNumber: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Contact Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">Business Address</label>
          <input type="text" required value={form.address} onChange={(e) => setForm({...form, address: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Headline (English)</label>
            <input type="text" required value={form.heroTitle} onChange={(e) => setForm({...form, heroTitle: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Headline (Hindi)</label>
            <input type="text" value={form.heroTitleHi} onChange={(e) => setForm({...form, heroTitleHi: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Subtitle (English)</label>
            <textarea rows={2} value={form.heroSubtitle} onChange={(e) => setForm({...form, heroSubtitle: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Hero Subtitle (Hindi)</label>
            <textarea rows={2} value={form.heroSubtitleHi} onChange={(e) => setForm({...form, heroSubtitleHi: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">About Text (English)</label>
            <textarea rows={3} value={form.aboutText} onChange={(e) => setForm({...form, aboutText: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">About Text (Hindi)</label>
            <textarea rows={3} value={form.aboutTextHi} onChange={(e) => setForm({...form, aboutTextHi: e.target.value})} className="w-full px-3.5 py-2 text-sm border border-[#D1D5DB] rounded-lg" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Replace Hero Banner Image</label>
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setHeroFile(e.target.files?.[0] || null)} className="text-xs" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Google Maps Link</label>
            <input type="url" value={form.googleMapsUrl} onChange={(e) => setForm({...form, googleMapsUrl: e.target.value})} className="w-full px-3.5 py-2 text-xs border border-[#D1D5DB] rounded-lg" />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
        >
          {saving ? 'Saving Settings...' : 'Save Website Settings'}
        </button>
      </form>
    </div>
  );
}

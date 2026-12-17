import {
  ClipboardList,
  Image as ImageIcon,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Package,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {useEffect, useState} from 'react';
import toast from 'react-hot-toast';
import {Link, Route, Routes, useLocation, useNavigate} from 'react-router-dom';
import {ChangePasswordPanel} from '../../components/ChangePasswordPanel.tsx';
import {BookingStatusLabel, PaymentStatusLabel} from '../../components/StatusText.tsx';
import {formatINR, useApp} from '../../context/AppContext.tsx';
import {api} from '../../lib/api.ts';
import type {Booking, Enquiry} from '../../types.ts';
import {AdminBookingsPage} from './AdminBookingsPage.tsx';
import {AdminPackagesPage, AdminServicesPage} from './AdminCatalogPages.tsx';
import {
  AdminCustomersPage,
  AdminEnquiriesPage,
  AdminGalleryPage,
  AdminSettingsPage,
} from './AdminManagementPages.tsx';

export function AdminLayout() {
  const {user, logout} = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    {to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true},
    {to: '/admin/bookings', label: 'Manage Bookings', icon: ClipboardList},
    {to: '/admin/services', label: 'Manage Services', icon: Layers},
    {to: '/admin/packages', label: 'Manage Packages', icon: Package},
    {to: '/admin/customers', label: 'Manage Customers', icon: Users},
    {to: '/admin/gallery', label: 'Manage Gallery', icon: ImageIcon},
    {to: '/admin/enquiries', label: 'Manage Enquiries', icon: Mail},
    {to: '/admin/settings', label: 'Website Settings', icon: Settings},
    {to: '/admin/password', label: 'Change Password', icon: KeyRound},
  ];

  async function handleLogout() {
    await logout();
    toast.success('Signed out of Admin Panel.');
    navigate('/', {replace: true});
  }

  return (
    <div className="h-screen overflow-hidden flex bg-[#FFFDF7]">
      {/* Fixed Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-[#1F2937] text-gray-200 flex-col justify-between h-full no-print">
        <div className="overflow-y-auto">
          <div className="px-5 py-5 border-b border-gray-800">
            <Link to="/" className="font-display text-xl font-bold text-[#D4AF37] block">
              S.K Tent House
            </Link>
            <span className="text-xs text-gray-400 block mt-0.5">Administrator Console</span>
          </div>
          <nav className="p-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? location.pathname === item.to
                : location.pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-[#800020] text-white'
                      : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-gray-800 space-y-2">
          <div className="px-2">
            <div className="text-xs font-semibold text-white truncate">{user?.fullName}</div>
            <div className="text-[11px] text-gray-400 truncate">{user?.email}</div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-red-300 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative w-64 bg-[#1F2937] text-gray-200 h-full flex flex-col justify-between p-4 z-10 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-800">
                <span className="font-display text-lg font-bold text-[#D4AF37]">Admin Panel</span>
                <button type="button" onClick={() => setMobileOpen(false)} className="p-1.5">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = item.exact
                    ? location.pathname === item.to
                    : location.pathname.startsWith(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-lg ${
                        active ? 'bg-[#800020] text-white' : 'text-gray-300 hover:bg-gray-800'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center gap-2 px-3 py-2 text-sm font-medium text-red-300 rounded-lg hover:bg-gray-800"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Independently Scrollable Main Viewport */}
      <div className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
        <header className="h-16 shrink-0 bg-white border-b border-[#E8DCC4] px-4 sm:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#374151] hover:bg-[#FFF8E7]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#6B7280]">
              <Link to="/" className="hover:text-[#800020]">Public Site</Link>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#1F2937]">S.K Tent House Admin</span>
            </div>
          </div>
          <Link
            to="/admin/bookings"
            className="px-4 py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] whitespace-nowrap"
          >
            Review Bookings
          </Link>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-7xl mx-auto">
            <Routes>
              <Route index element={<AdminOverview />} />
              <Route path="bookings" element={<AdminBookingsPage />} />
              <Route path="services" element={<AdminServicesPage />} />
              <Route path="packages" element={<AdminPackagesPage />} />
              <Route path="customers" element={<AdminCustomersPage />} />
              <Route path="gallery" element={<AdminGalleryPage />} />
              <Route path="enquiries" element={<AdminEnquiriesPage />} />
              <Route path="settings" element={<AdminSettingsPage />} />
              <Route path="password" element={<ChangePasswordPanel />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}

interface DashboardStats {
  totalCustomers: number;
  totalServices: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  completedBookings: number;
  totalEnquiries: number;
  totalReceivedPayments: number;
}

function AdminOverview() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [recentEnquiries, setRecentEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{stats: DashboardStats; recentBookings: Booking[]; recentEnquiries: Enquiry[]}>('/admin/dashboard')
      .then((res) => {
        setStats(res.data.stats);
        setRecentBookings(res.data.recentBookings || []);
        setRecentEnquiries(res.data.recentEnquiries || []);
      })
      .catch(() => {
        // Gracefully show empty state if request fails
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">Admin Dashboard</h1>
          <p className="text-sm text-[#6B7280]">Live operational summary from the S.K Tent House database.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/services" className="px-3.5 py-2 text-xs font-semibold border border-[#D1D5DB] bg-white rounded-lg hover:bg-[#FFF8E7]">
            + Add Service
          </Link>
          <Link to="/admin/packages" className="px-3.5 py-2 text-xs font-semibold border border-[#D1D5DB] bg-white rounded-lg hover:bg-[#FFF8E7]">
            Manage Packages
          </Link>
          <Link to="/admin/gallery" className="px-3.5 py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]">
            Upload Gallery Photo
          </Link>
        </div>
      </div>

      {loading || !stats ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="h-24 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {label: 'Total Customers', value: stats.totalCustomers},
            {label: 'Total Services', value: stats.totalServices},
            {label: 'Total Bookings', value: stats.totalBookings},
            {label: 'Pending Bookings', value: stats.pendingBookings},
            {label: 'Confirmed Bookings', value: stats.confirmedBookings},
            {label: 'Completed Bookings', value: stats.completedBookings},
            {label: 'Total Enquiries', value: stats.totalEnquiries},
            {label: 'Received Payments', value: formatINR(stats.totalReceivedPayments)},
          ].map((c) => (
            <div key={c.label} className="bg-white border border-[#E8DCC4] rounded-xl p-5">
              <div className="text-xs font-medium text-[#6B7280] mb-1.5">{c.label}</div>
              <div className="font-mono tabular-nums text-2xl font-bold text-[#800020]">{c.value}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8DCC4] flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">Recent Bookings</h2>
            <Link to="/admin/bookings" className="text-xs font-semibold text-[#800020] hover:underline">
              Manage All
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B7280]">No bookings received yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF8E7] text-[#4B5563] border-b border-[#E8DCC4]">
                  <tr>
                    <th className="px-4 py-2.5">Code</th>
                    <th className="px-4 py-2.5">Customer</th>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5 text-right">Total</th>
                    <th className="px-4 py-2.5">Status</th>
                    <th className="px-4 py-2.5">Payment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3ECE0]">
                  {recentBookings.map((b) => (
                    <tr key={b.id}>
                      <td className="px-4 py-2.5 font-mono font-semibold">{b.bookingCode}</td>
                      <td className="px-4 py-2.5">{b.customerName}</td>
                      <td className="px-4 py-2.5 font-mono">{b.eventStartDate}</td>
                      <td className="px-4 py-2.5 text-right font-mono tabular-nums font-semibold">{formatINR(b.totalAmount)}</td>
                      <td className="px-4 py-2.5"><BookingStatusLabel status={b.bookingStatus} /></td>
                      <td className="px-4 py-2.5"><PaymentStatusLabel status={b.paymentStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8DCC4] flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[#1F2937]">Recent Enquiries</h2>
            <Link to="/admin/enquiries" className="text-xs font-semibold text-[#800020] hover:underline">
              Manage All
            </Link>
          </div>
          {recentEnquiries.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6B7280]">No customer enquiries yet.</div>
          ) : (
            <div className="divide-y divide-[#F3ECE0]">
              {recentEnquiries.map((eq) => (
                <div key={eq.id} className="p-4 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[#1F2937]">{eq.fullName}</span>
                    <span className="text-xs font-medium text-[#800020]">{eq.status}</span>
                  </div>
                  <div className="text-xs text-[#4B5563]">{eq.subject}</div>
                  <div className="text-xs font-mono text-[#6B7280]">{eq.mobile}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

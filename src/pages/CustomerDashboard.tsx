import {
  CalendarPlus,
  ClipboardList,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  User as UserIcon,
  X,
} from 'lucide-react';
import {useCallback, useEffect, useMemo, useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {Link, Route, Routes, useLocation, useNavigate, useSearchParams} from 'react-router-dom';
import {ChangePasswordPanel} from '../components/ChangePasswordPanel.tsx';
import {SafeImage} from '../components/SafeImage.tsx';
import {BookingStatusLabel, PaymentStatusLabel} from '../components/StatusText.tsx';
import {formatINR, useApp} from '../context/AppContext.tsx';
import {api, getApiError} from '../lib/api.ts';
import type {Booking, PackageItem, PaymentMethod, PaymentRecord, Service, User} from '../types.ts';

export function CustomerDashboardLayout() {
  const {user, logout, t} = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {to: '/dashboard', label: t('Dashboard', 'डैशबोर्ड'), icon: LayoutDashboard, exact: true},
    {to: '/dashboard/bookings', label: t('My Bookings', 'मेरी बुकिंग'), icon: ClipboardList},
    {to: '/dashboard/book', label: t('New Booking', 'नई बुकिंग'), icon: CalendarPlus},
    {to: '/dashboard/profile', label: t('My Profile', 'मेरी प्रोफाइल'), icon: UserIcon},
    {to: '/dashboard/password', label: t('Change Password', 'पासवर्ड बदलें'), icon: KeyRound},
  ];

  async function handleLogout() {
    await logout();
    toast.success(t('Logged out.', 'लॉगआउट हो गया।'));
    navigate('/', {replace: true});
  }

  return (
    <div className="min-h-screen bg-[#FFFDF7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-white border-r border-[#E8DCC4] flex-col justify-between">
        <div>
          <div className="px-6 py-5 border-b border-[#E8DCC4]">
            <Link to="/" className="font-display text-xl font-bold text-[#800020] block">
              S.K Tent House
            </Link>
            <span className="text-xs text-[#6B7280] block mt-0.5">{t('Customer Portal', 'ग्राहक पोर्टल')}</span>
          </div>
          <nav className="p-4 space-y-1">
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
                      : 'text-[#374151] hover:bg-[#FFF8E7] hover:text-[#800020]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E8DCC4] space-y-3">
          <div className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-full overflow-hidden bg-[#FFF8E7] border border-[#E8DCC4] shrink-0">
              {user?.profileImage ? (
                <SafeImage src={user.profileImage} alt={user.fullName} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs font-bold text-[#800020]">
                  {user?.fullName?.slice(0, 1).toUpperCase()}
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#1F2937] truncate">{user?.fullName}</div>
              <div className="text-xs font-mono text-[#6B7280] truncate">{user?.mobile}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm font-medium text-[#B91C1C] rounded-lg hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('Logout', 'लॉगआउट')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-64 bg-white h-full flex flex-col justify-between p-4 z-10">
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#E8DCC4]">
                <span className="font-display text-lg font-bold text-[#800020]">S.K Tent House</span>
                <button type="button" onClick={() => setSidebarOpen(false)} className="p-1.5">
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
                      onClick={() => setSidebarOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg ${
                        active ? 'bg-[#800020] text-white' : 'text-[#374151] hover:bg-[#FFF8E7]'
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
              className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium text-[#B91C1C] rounded-lg hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span>{t('Logout', 'लॉगआउट')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 bg-white border-b border-[#E8DCC4] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-[#374151] hover:bg-[#FFF8E7]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-[#6B7280]">
              <Link to="/" className="hover:text-[#800020]">{t('Website', 'वेबसाइट')}</Link>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#1F2937]">{t('Customer Account', 'ग्राहक खाता')}</span>
            </div>
          </div>
          <Link
            to="/dashboard/book"
            className="px-4 py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] whitespace-nowrap"
          >
            {t('New Booking', 'नई बुकिंग')}
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          <Routes>
            <Route index element={<CustomerOverview />} />
            <Route path="bookings" element={<CustomerBookingsPage />} />
            <Route path="book" element={<NewBookingPage />} />
            <Route path="profile" element={<CustomerProfilePage />} />
            <Route path="password" element={<ChangePasswordPanel />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function CustomerOverview() {
  const {user, t} = useApp();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<{bookings: Booking[]}>('/bookings/my-bookings')
      .then((res) => setBookings(res.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => {
    return {
      total: bookings.length,
      pending: bookings.filter((b) => b.bookingStatus === 'Pending').length,
      confirmed: bookings.filter((b) => b.bookingStatus === 'Confirmed' || b.bookingStatus === 'In Progress').length,
      completed: bookings.filter((b) => b.bookingStatus === 'Completed').length,
    };
  }, [bookings]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1F2937]">
          {t('Welcome,', 'स्वागत है,')} {user?.fullName}
        </h1>
        <p className="text-sm text-[#6B7280] mt-1">
          {t('Manage your tent & decoration bookings and payment records.', 'अपनी टेंट व सजावट बुकिंग और भुगतान विवरण यहां देखें।')}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {label: t('Total Bookings', 'कुल बुकिंग'), value: stats.total},
          {label: t('Pending Bookings', 'लंबित बुकिंग'), value: stats.pending},
          {label: t('Confirmed Bookings', 'कन्फर्म बुकिंग'), value: stats.confirmed},
          {label: t('Completed Bookings', 'पूर्ण बुकिंग'), value: stats.completed},
        ].map((card) => (
          <div key={card.label} className="bg-white border border-[#E8DCC4] rounded-xl p-5">
            <div className="text-xs font-medium text-[#6B7280] mb-1.5">{card.label}</div>
            <div className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-[#800020]">{card.value}</div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8DCC4] flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-[#1F2937]">{t('Recent Bookings', 'हाल की बुकिंग')}</h2>
          <Link to="/dashboard/bookings" className="text-xs font-semibold text-[#800020] hover:underline">
            {t('View All', 'सभी देखें')}
          </Link>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#FFF8E7] rounded animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-sm text-[#4B5563]">{t('You have not placed any bookings yet.', 'आपने अभी तक कोई बुकिंग नहीं की है।')}</p>
            <Link
              to="/dashboard/book"
              className="inline-flex px-4 py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg"
            >
              {t('Create First Booking', 'पहली बुकिंग करें')}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8E7] text-xs font-semibold text-[#4B5563] border-b border-[#E8DCC4]">
                <tr>
                  <th className="px-5 py-3">Booking ID</th>
                  <th className="px-5 py-3">Service / Package</th>
                  <th className="px-5 py-3">Event Date</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {bookings.slice(0, 5).map((b) => (
                  <tr key={b.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-[#1F2937]">{b.bookingCode}</td>
                    <td className="px-5 py-3 font-medium text-[#1F2937]">{b.bookedItemName}</td>
                    <td className="px-5 py-3 font-mono text-xs text-[#4B5563]">{b.eventStartDate}</td>
                    <td className="px-5 py-3 text-right font-mono tabular-nums font-semibold">{formatINR(b.totalAmount)}</td>
                    <td className="px-5 py-3"><BookingStatusLabel status={b.bookingStatus} /></td>
                    <td className="px-5 py-3"><PaymentStatusLabel status={b.paymentStatus} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function CustomerBookingsPage() {
  const {t} = useApp();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<{booking: Booking; payments: PaymentRecord[]} | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const loadBookings = useCallback(() => {
    setLoading(true);
    api
      .get<{bookings: Booking[]}>('/bookings/my-bookings')
      .then((res) => setBookings(res.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function viewDetails(id: number) {
    try {
      const res = await api.get<{booking: Booking; payments: PaymentRecord[]}>(`/bookings/${id}`);
      setSelected(res.data);
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function submitCancel() {
    if (!cancelTarget) return;
    try {
      await api.patch(`/bookings/${cancelTarget.id}/cancel`, {reason: cancelReason || 'Customer requested cancellation'});
      toast.success(
        cancelTarget.bookingStatus === 'Pending'
          ? t('Booking cancelled.', 'बुकिंग रद्द कर दी गई।')
          : t('Cancellation request sent to S.K Tent House.', 'रद्दीकरण अनुरोध भेज दिया गया है।')
      );
      setCancelTarget(null);
      setCancelReason('');
      loadBookings();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">{t('My Bookings', 'मेरी बुकिंग')}</h1>
          <p className="text-sm text-[#6B7280]">{t('Track approval status, payment balance, or request cancellation.', 'बुकिंग स्थिति और भुगतान विवरण देखें।')}</p>
        </div>
        <Link to="/dashboard/book" className="px-4 py-2 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019]">
          {t('New Booking', 'नई बुकिंग')}
        </Link>
      </div>

      <div className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-[#FFF8E7] rounded animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-[#4B5563]">{t('No bookings found.', 'कोई बुकिंग नहीं मिली।')}</p>
            <Link to="/dashboard/book" className="inline-flex px-4 py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg">
              {t('Book Now', 'बुक करें')}
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8E7] text-xs font-semibold text-[#4B5563] border-b border-[#E8DCC4]">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Service / Package</th>
                  <th className="px-4 py-3">Event Date</th>
                  <th className="px-4 py-3 text-right">Total Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{b.bookingCode}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1F2937]">{b.bookedItemName}</div>
                      <div className="text-xs text-[#6B7280]">{b.eventType}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#374151]">
                      {b.eventStartDate}
                      {b.eventEndDate !== b.eventStartDate ? ` → ${b.eventEndDate}` : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold text-[#1F2937]">
                      {formatINR(b.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <BookingStatusLabel status={b.bookingStatus} />
                      {Boolean(b.cancellationRequested) && b.bookingStatus !== 'Cancelled' && (
                        <div className="text-[11px] text-[#B45309] mt-0.5">Cancellation requested</div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <PaymentStatusLabel status={b.paymentStatus} />
                      <div className="text-[11px] font-mono text-[#6B7280]">Due: {formatINR(b.remainingAmount)}</div>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => viewDetails(b.id)}
                        className="px-3 py-1.5 text-xs font-medium border border-[#D1D5DB] rounded-lg hover:bg-[#FFF8E7]"
                      >
                        {t('View Details', 'विवरण')}
                      </button>
                      {['Pending', 'Confirmed'].includes(b.bookingStatus) && !b.cancellationRequested && (
                        <button
                          type="button"
                          onClick={() => setCancelTarget(b)}
                          className="px-3 py-1.5 text-xs font-medium text-[#B91C1C] border border-red-200 rounded-lg hover:bg-red-50"
                        >
                          {t('Request Cancellation', 'रद्द अनुरोध')}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Details Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setSelected(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-4">
              <div>
                <span className="font-mono text-xs text-[#6B7280]">{selected.booking.bookingCode}</span>
                <h2 className="font-display text-xl font-bold text-[#1F2937]">{selected.booking.bookedItemName}</h2>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-2 rounded-lg hover:bg-[#FFF8E7]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div><span className="text-xs text-[#6B7280] block">Event Type</span>{selected.booking.eventType}</div>
              <div><span className="text-xs text-[#6B7280] block">Dates</span><span className="font-mono">{selected.booking.eventStartDate} to {selected.booking.eventEndDate} ({selected.booking.eventDays} days)</span></div>
              <div><span className="text-xs text-[#6B7280] block">Guests</span><span className="font-mono">{selected.booking.guestsCount}</span></div>
              <div><span className="text-xs text-[#6B7280] block">Preferred Payment</span>{selected.booking.preferredPaymentMethod}</div>
              <div className="sm:col-span-2"><span className="text-xs text-[#6B7280] block">Event Address</span>{selected.booking.eventAddress}</div>
              {selected.booking.requirements && (
                <div className="sm:col-span-2"><span className="text-xs text-[#6B7280] block">Requirements</span>{selected.booking.requirements}</div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-3 p-4 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl text-sm">
              <div>
                <span className="text-xs text-[#6B7280] block">Total Agreed</span>
                <span className="font-mono tabular-nums font-bold text-[#1F2937]">{formatINR(selected.booking.totalAmount)}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">Paid Amount</span>
                <span className="font-mono tabular-nums font-bold text-[#15803D]">{formatINR(selected.booking.paidAmount)}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">Remaining</span>
                <span className="font-mono tabular-nums font-bold text-[#800020]">{formatINR(selected.booking.remainingAmount)}</span>
              </div>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-[#1F2937] mb-2">Payment History</h3>
              {selected.payments.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No payments recorded yet.</p>
              ) : (
                <div className="border border-[#E8DCC4] rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#FFF8E7] text-[#4B5563]">
                      <tr>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Method</th>
                        <th className="px-3 py-2">Reference</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3ECE0]">
                      {selected.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-3 py-2 font-mono">{p.paymentDate}</td>
                          <td className="px-3 py-2">{p.paymentMethod}</td>
                          <td className="px-3 py-2 font-mono">{p.transactionRef || '-'}</td>
                          <td className="px-3 py-2 text-right font-mono font-semibold">{formatINR(p.amount)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Confirmation Dialog */}
      {cancelTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setCancelTarget(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-xl font-bold text-[#1F2937]">
              {t('Request Booking Cancellation', 'बुकिंग रद्द करने का अनुरोध')}
            </h2>
            <p className="text-sm text-[#4B5563]">
              Booking <span className="font-mono font-semibold">{cancelTarget.bookingCode}</span> ({cancelTarget.bookedItemName})
            </p>
            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">Reason (Optional)</label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Share reason for cancellation..."
                className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCancelTarget(null)} className="px-4 py-2 text-sm border border-[#D1D5DB] rounded-lg">
                Keep Booking
              </button>
              <button type="button" onClick={submitCancel} className="px-4 py-2 text-sm font-semibold bg-[#B91C1C] text-white rounded-lg">
                Confirm Cancellation
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function NewBookingPage() {
  const {user, t} = useApp();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [services, setServices] = useState<Service[]>([]);
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);

  const today = new Date().toISOString().slice(0, 10);
  const initialType = params.get('type') === 'package' ? 'package' : 'service';
  const initialId = params.get('id') || '';

  const [form, setForm] = useState({
    customerName: user?.fullName || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
    eventType: 'Wedding',
    itemType: initialType as 'service' | 'package',
    itemId: initialId,
    eventStartDate: today,
    eventEndDate: today,
    eventAddress: user?.address || '',
    guestsCount: 200,
    requirements: '',
    preferredPaymentMethod: 'Cash' as PaymentMethod,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.get<{services: Service[]}>('/services'), api.get<{packages: PackageItem[]}>('/packages')])
      .then(([sRes, pRes]) => {
        const sList = sRes.data.services || [];
        const pList = pRes.data.packages || [];
        setServices(sList);
        setPackages(pList);
        if (!form.itemId) {
          if (initialType === 'package' && pList[0]) {
            setForm((prev) => ({...prev, itemId: String(pList[0].id)}));
          } else if (sList[0]) {
            setForm((prev) => ({...prev, itemId: String(sList[0].id)}));
          }
        }
      })
      .catch(() => {
        setServices([]);
        setPackages([]);
      })
      .finally(() => setLoadingItems(false));
  }, []);

  const estimatedTotal = useMemo(() => {
    const unitPrice =
      form.itemType === 'package'
        ? packages.find((p) => String(p.id) === String(form.itemId))?.price || 0
        : services.find((s) => String(s.id) === String(form.itemId))?.price || 0;
    const s = new Date(form.eventStartDate + 'T00:00:00Z');
    const e = new Date(form.eventEndDate + 'T00:00:00Z');
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime()) || e < s) return 0;
    const days = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return days === 1 ? unitPrice : Math.round(unitPrice + (days - 1) * unitPrice * 0.5);
  }, [form.itemType, form.itemId, form.eventStartDate, form.eventEndDate, services, packages]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.itemId) {
      toast.error('Please select a service or package.');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        customerName: form.customerName,
        mobile: form.mobile,
        email: form.email,
        eventType: form.eventType,
        itemType: form.itemType,
        serviceId: form.itemType === 'service' ? Number(form.itemId) : undefined,
        packageId: form.itemType === 'package' ? Number(form.itemId) : undefined,
        eventStartDate: form.eventStartDate,
        eventEndDate: form.eventEndDate,
        eventAddress: form.eventAddress,
        guestsCount: Number(form.guestsCount),
        requirements: form.requirements,
        preferredPaymentMethod: form.preferredPaymentMethod,
      };
      const res = await api.post<{booking: Booking}>('/bookings', payload);
      toast.success(`Booking ${res.data.booking.bookingCode} submitted!`);
      navigate('/dashboard/bookings');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">{t('New Event Booking', 'नई बुकिंग फॉर्म')}</h1>
        <p className="text-sm text-[#6B7280]">
          {t('Submit your event details. Final price is calculated securely and snapshot-locked on submission.', 'कार्यक्रम की जानकारी भरें। सबमिट करने के बाद बुकिंग स्थिति ट्रैक कर सकते हैं।')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Customer Name', 'ग्राहक का नाम')} *</label>
            <input
              type="text"
              required
              value={form.customerName}
              onChange={(e) => setForm({...form, customerName: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Mobile Number', 'मोबाइल नंबर')} *</label>
            <input
              type="tel"
              required
              maxLength={10}
              value={form.mobile}
              onChange={(e) => setForm({...form, mobile: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Email', 'ईमेल')} *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Event Type', 'कार्यक्रम का प्रकार')} *</label>
            <select
              value={form.eventType}
              onChange={(e) => setForm({...form, eventType: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg bg-white focus:outline-none focus:border-[#800020]"
            >
              {['Wedding', 'Engagement', 'Birthday', 'Reception', 'Anniversary', 'Other Events'].map((ev) => (
                <option key={ev} value={ev}>{ev}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Booking Type', 'बुकिंग प्रकार')} *</label>
            <select
              value={form.itemType}
              onChange={(e) => {
                const nextType = e.target.value === 'package' ? 'package' : 'service';
                const nextId = nextType === 'package' ? String(packages[0]?.id || '') : String(services[0]?.id || '');
                setForm({...form, itemType: nextType, itemId: nextId});
              }}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg bg-white focus:outline-none focus:border-[#800020]"
            >
              <option value="service">Single Service</option>
              <option value="package">Event Package</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">
              {form.itemType === 'package' ? t('Select Package', 'पैकेज चुनें') : t('Select Service', 'सेवा चुनें')} *
            </label>
            <select
              required
              disabled={loadingItems}
              value={form.itemId}
              onChange={(e) => setForm({...form, itemId: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg bg-white focus:outline-none focus:border-[#800020]"
            >
              {form.itemType === 'package'
                ? packages.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatINR(p.price)})
                    </option>
                  ))
                : services.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({formatINR(s.price)})
                    </option>
                  ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Event Start Date', 'प्रारंभ तिथि')} *</label>
            <input
              type="date"
              required
              min={today}
              value={form.eventStartDate}
              onChange={(e) =>
                setForm((prev) => ({
                  ...prev,
                  eventStartDate: e.target.value,
                  eventEndDate: prev.eventEndDate < e.target.value ? e.target.value : prev.eventEndDate,
                }))
              }
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Event End Date', 'समाप्ति तिथि')} *</label>
            <input
              type="date"
              required
              min={form.eventStartDate || today}
              value={form.eventEndDate}
              onChange={(e) => setForm({...form, eventEndDate: e.target.value})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Number of Guests', 'मेहमानों की संख्या')} *</label>
            <input
              type="number"
              required
              min={10}
              max={5000}
              value={form.guestsCount}
              onChange={(e) => setForm({...form, guestsCount: Number(e.target.value)})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Event Address', 'कार्यक्रम स्थल का पूरा पता')} *</label>
          <input
            type="text"
            required
            value={form.eventAddress}
            onChange={(e) => setForm({...form, eventAddress: e.target.value})}
            placeholder="Village / Mohalla, Post, Sultanpur, UP"
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Preferred Payment Method', 'भुगतान माध्यम')}</label>
            <select
              value={form.preferredPaymentMethod}
              onChange={(e) => setForm({...form, preferredPaymentMethod: e.target.value as PaymentMethod})}
              className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg bg-white focus:outline-none focus:border-[#800020]"
            >
              <option value="Cash">Cash</option>
              <option value="UPI">UPI</option>
              <option value="Bank Transfer">Bank Transfer</option>
              <option value="Pay Later">Pay Later</option>
            </select>
          </div>
          <div className="p-3.5 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl flex items-center justify-between">
            <span className="text-xs font-medium text-[#4B5563]">{t('Estimated Total Price', 'अनुमानित कुल राशि')}</span>
            <span className="font-mono tabular-nums text-xl font-bold text-[#800020]">{formatINR(estimatedTotal)}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Additional Requirements', 'अतिरिक्त आवश्यकताएं')}</label>
          <textarea
            rows={3}
            value={form.requirements}
            onChange={(e) => setForm({...form, requirements: e.target.value})}
            placeholder="Color preference, stage size, extra chairs, generator need..."
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="px-6 py-3 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
        >
          {submitting ? t('Submitting Booking...', 'सबमिट हो रहा है...') : t('Submit Booking', 'बुकिंग सबमिट करें')}
        </button>
      </form>
    </div>
  );
}

function CustomerProfilePage() {
  const {user, setAuthSession, t} = useApp();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [address, setAddress] = useState(user?.address || '');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('fullName', fullName);
      fd.append('mobile', mobile);
      fd.append('address', address);
      if (file) fd.append('profileImageFile', file);
      const res = await api.put<{user: User}>('/customers/profile', fd);
      setAuthSession(res.data.user);
      setFile(null);
      toast.success(t('Profile updated!', 'प्रोफाइल अपडेट हो गई!'));
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl bg-white border border-[#E8DCC4] rounded-2xl p-6 sm:p-8 space-y-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 rounded-full overflow-hidden bg-[#FFF8E7] border border-[#E8DCC4] shrink-0">
          {user?.profileImage ? (
            <SafeImage src={user.profileImage} alt={user.fullName} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xl font-bold text-[#800020]">
              {user?.fullName?.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
        <div>
          <h1 className="font-display text-2xl font-bold text-[#1F2937]">{t('My Profile', 'मेरी प्रोफाइल')}</h1>
          <p className="text-xs text-[#6B7280]">{user?.email}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Full Name', 'पूरा नाम')}</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Mobile Number', 'मोबाइल नंबर')}</label>
          <input
            type="tel"
            required
            maxLength={10}
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Address', 'पता')}</label>
          <textarea
            rows={2}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#374151] mb-1.5">{t('Profile Photo (JPG/PNG/WebP)', 'प्रोफाइल फोटो')}</label>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="text-xs text-[#4B5563] file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#FFF8E7] file:text-[#800020]"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 text-sm font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-60"
        >
          {saving ? t('Saving...', 'सेव हो रहा है...') : t('Save Profile', 'प्रोफाइल सेव करें')}
        </button>
      </form>
    </div>
  );
}

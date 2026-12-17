import {Printer, Search, X} from 'lucide-react';
import {useCallback, useEffect, useState, type FormEvent} from 'react';
import toast from 'react-hot-toast';
import {BookingStatusLabel, PaymentStatusLabel} from '../../components/StatusText.tsx';
import {formatINR} from '../../context/AppContext.tsx';
import {api, getApiError} from '../../lib/api.ts';
import type {Booking, BookingStatus, PaymentMethod, PaymentRecord} from '../../types.ts';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [detail, setDetail] = useState<{booking: Booking; payments: PaymentRecord[]} | null>(null);
  const [agreedPrice, setAgreedPrice] = useState('');
  const [agreedNote, setAgreedNote] = useState('');
  const [payForm, setPayForm] = useState({
    amount: '',
    paymentMethod: 'Cash' as PaymentMethod,
    transactionRef: '',
    paymentDate: new Date().toISOString().slice(0, 10),
    notes: '',
  });

  const loadBookings = useCallback(() => {
    setLoading(true);
    api
      .get<{bookings: Booking[]}>('/admin/bookings', {
        params: {
          status: statusFilter !== 'All' ? statusFilter : undefined,
          date: dateFilter || undefined,
          search: search || undefined,
        },
      })
      .then((res) => setBookings(res.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  }, [statusFilter, dateFilter, search]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function openBooking(id: number) {
    try {
      const res = await api.get<{booking: Booking; payments: PaymentRecord[]}>(`/bookings/${id}`);
      setDetail(res.data);
      setAgreedPrice(String(res.data.booking.totalAmount));
      setAgreedNote(res.data.booking.agreedPriceNote || '');
      setPayForm({
        amount: String(res.data.booking.remainingAmount || ''),
        paymentMethod: res.data.booking.preferredPaymentMethod || 'Cash',
        transactionRef: '',
        paymentDate: new Date().toISOString().slice(0, 10),
        notes: '',
      });
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function updateStatus(id: number, bookingStatus: BookingStatus) {
    try {
      const res = await api.patch<{booking: Booking}>(`/admin/bookings/${id}/status`, {bookingStatus});
      toast.success(`Booking status updated to ${bookingStatus}`);
      if (detail && detail.booking.id === id) {
        setDetail({...detail, booking: res.data.booking});
      }
      loadBookings();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function handlePriceUpdate(e: FormEvent) {
    e.preventDefault();
    if (!detail) return;
    try {
      const res = await api.patch<{booking: Booking}>(`/admin/bookings/${detail.booking.id}/price`, {
        totalAmount: Number(agreedPrice),
        agreedPriceNote: agreedNote,
      });
      setDetail({...detail, booking: res.data.booking});
      toast.success('Agreed price updated!');
      loadBookings();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  async function handleRecordPayment(e: FormEvent) {
    e.preventDefault();
    if (!detail) return;
    try {
      const res = await api.post<{booking: Booking; payments: PaymentRecord[]}>('/admin/payments', {
        bookingId: detail.booking.id,
        amount: Number(payForm.amount),
        paymentMethod: payForm.paymentMethod,
        transactionRef: payForm.transactionRef,
        paymentDate: payForm.paymentDate,
        notes: payForm.notes,
      });
      setDetail(res.data);
      setPayForm((prev) => ({
        ...prev,
        amount: String(res.data.booking.remainingAmount || ''),
        transactionRef: '',
        notes: '',
      }));
      toast.success('Payment recorded and verified!');
      loadBookings();
    } catch (err) {
      toast.error(getApiError(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="font-display text-2xl font-bold text-[#1F2937]">Manage Bookings</h1>
        <p className="text-sm text-[#6B7280]">Confirm requests, check capacity, adjust agreed prices, and record Cash/UPI/Bank payments.</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white border border-[#E8DCC4] rounded-xl p-4 no-print">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Booking ID, customer, mobile..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-[#D1D5DB] rounded-lg focus:outline-none focus:border-[#800020]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg bg-white"
        >
          {['All', 'Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rejected'].map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
        />
        {(statusFilter !== 'All' || dateFilter || search) && (
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setDateFilter('');
              setSearch('');
            }}
            className="px-3 py-2 text-xs font-medium text-[#800020] hover:underline"
          >
            Reset
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white border border-[#E8DCC4] rounded-xl overflow-hidden no-print">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-12 bg-[#FFF8E7] rounded animate-pulse" />
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#6B7280]">No bookings match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FFF8E7] text-xs font-semibold text-[#4B5563] border-b border-[#E8DCC4]">
                <tr>
                  <th className="px-4 py-3">Booking ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Service / Package</th>
                  <th className="px-4 py-3">Event Dates</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Paid</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3ECE0]">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-[#FFFDF7]">
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{b.bookingCode}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-[#1F2937]">{b.customerName}</div>
                      <div className="text-xs font-mono text-[#6B7280]">{b.mobile}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-[#1F2937]">{b.bookedItemName}</div>
                      <div className="text-xs text-[#6B7280]">{b.eventType} · {b.guestsCount} guests</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#4B5563]">
                      {b.eventStartDate}
                      {b.eventEndDate !== b.eventStartDate ? ` → ${b.eventEndDate}` : ''}
                    </td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums font-semibold">{formatINR(b.totalAmount)}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-xs">
                      <div className="font-semibold text-[#15803D]">{formatINR(b.paidAmount)}</div>
                      <PaymentStatusLabel status={b.paymentStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <BookingStatusLabel status={b.bookingStatus} />
                      {Boolean(b.cancellationRequested) && b.bookingStatus !== 'Cancelled' && (
                        <div className="text-[11px] font-semibold text-[#B91C1C]">Cancel Requested</div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right space-x-1.5 whitespace-nowrap">
                      {b.bookingStatus === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(b.id, 'Confirmed')}
                            className="px-2.5 py-1.5 text-xs font-semibold bg-[#15803D] text-white rounded-md hover:bg-[#166534]"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(b.id, 'Rejected')}
                            className="px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] border border-red-200 rounded-md hover:bg-red-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => openBooking(b.id)}
                        className="px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] rounded-md hover:bg-[#FFF8E7]"
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Booking Manage & Printable Receipt Modal */}
      {detail && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setDetail(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between border-b border-[#E8DCC4] pb-4">
              <div>
                <div className="font-mono text-xs text-[#6B7280]">{detail.booking.bookingCode} · S.K Tent House Receipt</div>
                <h2 className="font-display text-2xl font-bold text-[#1F2937]">{detail.booking.bookedItemName}</h2>
                <p className="text-xs text-[#4B5563]">
                  {detail.booking.customerName} · {detail.booking.mobile} · {detail.booking.email}
                </p>
              </div>
              <div className="flex items-center gap-2 no-print">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#D1D5DB] rounded-lg hover:bg-[#FFF8E7]"
                >
                  <Printer className="w-4 h-4" />
                  Print
                </button>
                <button type="button" onClick={() => setDetail(null)} className="p-2 rounded-lg hover:bg-[#FFF8E7]">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
              <div><span className="text-[#6B7280] block">Event Type</span><span className="font-semibold">{detail.booking.eventType}</span></div>
              <div><span className="text-[#6B7280] block">Dates</span><span className="font-mono font-semibold">{detail.booking.eventStartDate} → {detail.booking.eventEndDate}</span></div>
              <div><span className="text-[#6B7280] block">Guests</span><span className="font-mono font-semibold">{detail.booking.guestsCount}</span></div>
              <div><span className="text-[#6B7280] block">Booked Unit Rate</span><span className="font-mono font-semibold">{formatINR(detail.booking.bookedUnitPrice)}</span></div>
              <div className="col-span-2 sm:col-span-4"><span className="text-[#6B7280] block">Venue Address</span><span className="font-medium">{detail.booking.eventAddress}</span></div>
              {detail.booking.requirements && (
                <div className="col-span-2 sm:col-span-4"><span className="text-[#6B7280] block">Customer Notes</span><span>{detail.booking.requirements}</span></div>
              )}
            </div>

            {/* Status Update */}
            <div className="p-4 bg-[#FFF8E7] border border-[#E8DCC4] rounded-xl space-y-3 no-print">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#1F2937]">Update Booking Status</span>
                <BookingStatusLabel status={detail.booking.bookingStatus} />
              </div>
              <div className="flex flex-wrap gap-2">
                {(['Pending', 'Confirmed', 'In Progress', 'Completed', 'Cancelled', 'Rejected'] as BookingStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => updateStatus(detail.booking.id, st)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
                      detail.booking.bookingStatus === st
                        ? 'bg-[#800020] text-white border-[#800020]'
                        : 'bg-white text-[#374151] border-[#D1D5DB] hover:bg-[#FFFDF7]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              {Boolean(detail.booking.cancellationRequested) && detail.booking.bookingStatus !== 'Cancelled' && (
                <div className="pt-2 border-t border-[#E8DCC4] flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#B91C1C] font-medium">Customer requested cancellation: {detail.booking.cancellationReason}</span>
                  <button
                    type="button"
                    onClick={() => updateStatus(detail.booking.id, 'Cancelled')}
                    className="px-3 py-1.5 font-semibold bg-[#B91C1C] text-white rounded-lg shrink-0"
                  >
                    Approve Cancellation
                  </button>
                </div>
              )}
            </div>

            {/* Financial Summary */}
            <div className="grid grid-cols-3 gap-4 p-4 bg-[#FFFDF7] border border-[#E8DCC4] rounded-xl">
              <div>
                <span className="text-xs text-[#6B7280] block">Agreed Total</span>
                <span className="font-mono tabular-nums text-lg font-bold text-[#1F2937]">{formatINR(detail.booking.totalAmount)}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">Paid Amount</span>
                <span className="font-mono tabular-nums text-lg font-bold text-[#15803D]">{formatINR(detail.booking.paidAmount)}</span>
              </div>
              <div>
                <span className="text-xs text-[#6B7280] block">Remaining Balance</span>
                <span className="font-mono tabular-nums text-lg font-bold text-[#800020]">{formatINR(detail.booking.remainingAmount)}</span>
              </div>
            </div>

            {/* Adjust Agreed Price & Record Payment */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 no-print">
              <form onSubmit={handlePriceUpdate} className="p-4 border border-[#E8DCC4] rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-[#1F2937]">Update Agreed Price (Customer Approved)</h3>
                <div>
                  <label className="block text-xs text-[#6B7280] mb-1">Total Agreed Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={detail.booking.paidAmount}
                    value={agreedPrice}
                    onChange={(e) => setAgreedPrice(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6B7280] mb-1">Approval Note</label>
                  <input
                    type="text"
                    value={agreedNote}
                    onChange={(e) => setAgreedNote(e.target.value)}
                    placeholder="Reason / customer agreement note"
                    className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                  />
                </div>
                <button type="submit" className="px-4 py-2 text-xs font-semibold border border-[#800020] text-[#800020] rounded-lg hover:bg-[#FFF8E7]">
                  Save Agreed Price
                </button>
              </form>

              <form onSubmit={handleRecordPayment} className="p-4 border border-[#E8DCC4] rounded-xl space-y-3">
                <h3 className="text-sm font-semibold text-[#1F2937]">Record Advance / Remaining Payment</h3>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-[#6B7280] mb-1">Amount (₹)</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={Math.max(1, detail.booking.remainingAmount)}
                      value={payForm.amount}
                      onChange={(e) => setPayForm({...payForm, amount: e.target.value})}
                      className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B7280] mb-1">Method</label>
                    <select
                      value={payForm.paymentMethod}
                      onChange={(e) => setPayForm({...payForm, paymentMethod: e.target.value as PaymentMethod})}
                      className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg bg-white"
                    >
                      <option value="Cash">Cash</option>
                      <option value="UPI">UPI</option>
                      <option value="Bank Transfer">Bank Transfer</option>
                      <option value="Pay Later">Pay Later</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs text-[#6B7280] mb-1">Transaction Ref</label>
                    <input
                      type="text"
                      value={payForm.transactionRef}
                      onChange={(e) => setPayForm({...payForm, transactionRef: e.target.value})}
                      placeholder="UPI Ref / Receipt #"
                      className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B7280] mb-1">Payment Date</label>
                    <input
                      type="date"
                      required
                      value={payForm.paymentDate}
                      onChange={(e) => setPayForm({...payForm, paymentDate: e.target.value})}
                      className="w-full px-3 py-2 text-sm border border-[#D1D5DB] rounded-lg"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={detail.booking.remainingAmount <= 0}
                  className="w-full py-2 text-xs font-semibold bg-[#800020] text-white rounded-lg hover:bg-[#660019] disabled:opacity-50"
                >
                  {detail.booking.remainingAmount <= 0 ? 'Fully Paid' : 'Record Verified Payment'}
                </button>
              </form>
            </div>

            {/* Payment Ledger */}
            <div>
              <h3 className="text-sm font-semibold text-[#1F2937] mb-2">Payment Ledger</h3>
              {detail.payments.length === 0 ? (
                <p className="text-xs text-[#6B7280]">No payments recorded yet.</p>
              ) : (
                <div className="border border-[#E8DCC4] rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-[#FFF8E7] text-[#4B5563]">
                      <tr>
                        <th className="px-3 py-2">Date</th>
                        <th className="px-3 py-2">Method</th>
                        <th className="px-3 py-2">Ref</th>
                        <th className="px-3 py-2">Verified By</th>
                        <th className="px-3 py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3ECE0]">
                      {detail.payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-3 py-2 font-mono">{p.paymentDate}</td>
                          <td className="px-3 py-2">{p.paymentMethod}</td>
                          <td className="px-3 py-2 font-mono">{p.transactionRef || '-'}</td>
                          <td className="px-3 py-2">{p.recordedByName || 'Admin'}</td>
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
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { Guest, ReservationStatus } from '../../types/pms';

const RES_STATUS_LABELS: Record<ReservationStatus, { label: string; cls: string }> = {
  checked_in: {
    label: 'In House',
    cls: 'bg-[#E6F7F0] text-[#0E7A50] dark:bg-emerald-950/60 dark:text-emerald-300',
  },
  arriving_today: {
    label: 'Arriving Today',
    cls: 'bg-[#FAF3E6] text-[#9A6E24] dark:bg-amber-950/50 dark:text-amber-300',
  },
  confirmed: {
    label: 'Confirmed',
    cls: 'bg-[#ECF5F1] text-[#184232] dark:bg-slate-800 dark:text-emerald-200',
  },
  checked_out: {
    label: 'Checked Out',
    cls: 'bg-[#F1F3F2] text-[#4B5563] dark:bg-slate-800 dark:text-slate-300',
  },
  cancelled: {
    label: 'Cancelled',
    cls: 'bg-[#FEE2E2] text-[#B91C1C] dark:bg-red-950/50 dark:text-red-300',
  },
};

export const ReservationsView: React.FC = () => {
  const {
    reservations,
    properties,
    rooms,
    guests,
    selectedPropertyId,
    searchQuery,
    setNewReservationOpen,
    checkInReservation,
    checkOutReservation,
    cancelReservation,
    formatCurrency,
  } = usePms();

  const [statusTab, setStatusTab] = useState<'all' | ReservationStatus>('all');
  const [selectedResId, setSelectedResId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reservations.filter((r) => {
      if (selectedPropertyId !== 'all' && r.propertyId !== selectedPropertyId) return false;
      if (statusTab !== 'all' && r.status !== statusTab) return false;
      if (q) {
        const guest = guests.find((g) => g.id === r.guestId);
        const room = rooms.find((rm) => rm.id === r.roomId);
        const match =
          r.reference.toLowerCase().includes(q) ||
          (guest?.name.toLowerCase().includes(q) ?? false) ||
          (room?.number.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      return true;
    });
  }, [reservations, selectedPropertyId, statusTab, searchQuery, guests, rooms]);

  const activeDetail = reservations.find((r) => r.id === selectedResId) ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Reservations Ledger
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            {filtered.length} bookings across direct web, diplomatic accounts, and luxury OTAs
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewReservationOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          New Reservation
        </button>
      </div>

      {/* Segmented Tabs */}
      <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#EAECEB] dark:border-slate-800 w-fit">
        {(['all', 'checked_in', 'arriving_today', 'confirmed', 'checked_out', 'cancelled'] as const).map(
          (tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusTab(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                statusTab === tab
                  ? 'bg-[#184232] text-white'
                  : 'text-[#6B7280] dark:text-slate-400 hover:bg-[#F5F7F6] dark:hover:bg-slate-800'
              }`}
            >
              {tab === 'all' ? 'All Bookings' : RES_STATUS_LABELS[tab].label}
            </button>
          )
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
        {filtered.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarDays className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
            <div className="text-sm font-semibold text-[#111827] dark:text-white">
              No reservations found
            </div>
            <p className="text-xs text-[#6B7280] mt-1">
              Try clearing your filter or create a new reservation.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Guest</th>
                <th className="py-3 px-4">Property &amp; Unit</th>
                <th className="py-3 px-4">Stay Dates</th>
                <th className="py-3 px-4">Source</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Total Folio</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
              {filtered.map((res) => {
                const guest = guests.find((g) => g.id === res.guestId);
                const prop = properties.find((p) => p.id === res.propertyId);
                const room = rooms.find((r) => r.id === res.roomId);
                const meta = RES_STATUS_LABELS[res.status];
                return (
                  <tr
                    key={res.id}
                    onClick={() => setSelectedResId(res.id)}
                    className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-4 font-mono-tabular font-semibold text-[#184232] dark:text-emerald-300 whitespace-nowrap">
                      {res.reference}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#111827] dark:text-white">
                        {guest?.name}
                      </div>
                      <div className="text-[11px] text-[#6B7280]">
                        {res.adults} adults{res.children > 0 ? `, ${res.children} ch` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-[#111827] dark:text-white">{prop?.name}</div>
                      <div className="text-[11px] text-[#6B7280]">
                        Unit {room?.number} · {room?.name}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono-tabular text-[#4B5563] dark:text-slate-300 whitespace-nowrap">
                      {res.checkInDate} → {res.checkOutDate}
                      <span className="text-[#6B7280] ml-1.5">({res.nights}n)</span>
                    </td>
                    <td className="py-3 px-4 text-[#6B7280] dark:text-slate-400 whitespace-nowrap">
                      {res.source}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${meta.cls}`}>
                        {meta.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono-tabular font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                      {formatCurrency(res.totalAmount)}
                    </td>
                    <td
                      className="py-3 px-4 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {(res.status === 'arriving_today' || res.status === 'confirmed') && (
                        <button
                          type="button"
                          onClick={() => checkInReservation(res.id)}
                          className="px-2.5 py-1 rounded-md bg-[#184232] text-white text-[11px] font-semibold hover:bg-[#123326]"
                        >
                          Check In
                        </button>
                      )}
                      {res.status === 'checked_in' && (
                        <button
                          type="button"
                          onClick={() => checkOutReservation(res.id)}
                          className="px-2.5 py-1 rounded-md bg-[#FAF3E6] text-[#8E692A] border border-[#EBD8B5] text-[11px] font-semibold hover:bg-[#F3E7D0]"
                        >
                          Check Out
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {activeDetail && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="font-mono-tabular text-xs font-semibold text-[#184232] dark:text-emerald-300">
                  {activeDetail.reference}
                </div>
                <h3 className="text-lg font-bold text-[#111827] dark:text-white">
                  {guests.find((g) => g.id === activeDetail.guestId)?.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedResId(null)}
                className="p-1 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs text-[#4B5563] dark:text-slate-300 border-t border-b border-[#EFF2F0] dark:border-slate-800 py-3">
              <div className="flex justify-between">
                <span>Property</span>
                <span className="font-semibold text-[#111827] dark:text-white">
                  {properties.find((p) => p.id === activeDetail.propertyId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Suite / Room</span>
                <span className="font-semibold text-[#111827] dark:text-white">
                  {rooms.find((r) => r.id === activeDetail.roomId)?.number} ·{' '}
                  {rooms.find((r) => r.id === activeDetail.roomId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Dates</span>
                <span className="font-mono-tabular">
                  {activeDetail.checkInDate} to {activeDetail.checkOutDate} ({activeDetail.nights} nights)
                </span>
              </div>
              <div className="flex justify-between">
                <span>Total Folio</span>
                <span className="font-mono-tabular font-bold text-[#184232] dark:text-emerald-300">
                  {formatCurrency(activeDetail.totalAmount)}
                </span>
              </div>
              {activeDetail.notes && (
                <div className="pt-1 text-[#6B7280] italic">&ldquo;{activeDetail.notes}&rdquo;</div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2">
              {activeDetail.status !== 'cancelled' && activeDetail.status !== 'checked_out' ? (
                <button
                  type="button"
                  onClick={() => {
                    cancelReservation(activeDetail.id);
                    setSelectedResId(null);
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-[#DC2626] hover:bg-red-50"
                >
                  Cancel Booking
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setSelectedResId(null)}
                className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const GuestsView: React.FC = () => {
  const { guests, reservations, searchQuery, addGuest, formatCurrency } = usePms();
  const [tierFilter, setTierFilter] = useState<'all' | Guest['tier']>('all');
  const [addOpen, setAddOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [nationality, setNationality] = useState('United States');
  const [tier, setTier] = useState<Guest['tier']>('Standard');
  const [preferences, setPreferences] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return guests.filter((g) => {
      if (tierFilter !== 'all' && g.tier !== tierFilter) return false;
      if (
        q &&
        !g.name.toLowerCase().includes(q) &&
        !g.email.toLowerCase().includes(q) &&
        !g.nationality.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [guests, tierFilter, searchQuery]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addGuest({
      name: name.trim(),
      email: email.trim() || 'guest@veridian.com',
      phone: phone.trim() || '+1 555 010 4421',
      nationality,
      tier,
      preferences: preferences.trim() || 'Standard hospitality profile',
    });
    setName('');
    setEmail('');
    setPhone('');
    setPreferences('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Guest Directory
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            VIP concierge preferences, stay history, and lifetime portfolio value
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Guest Profile
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1 bg-white dark:bg-slate-900 p-1.5 rounded-xl border border-[#EAECEB] dark:border-slate-800 w-fit">
        {(['all', 'VIP', 'Returning', 'Standard'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTierFilter(t)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
              tierFilter === t
                ? 'bg-[#184232] text-white'
                : 'text-[#6B7280] dark:text-slate-400 hover:bg-[#F5F7F6] dark:hover:bg-slate-800'
            }`}
          >
            {t === 'all' ? 'All Guests' : t}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-10 text-center">
            <Users className="w-8 h-8 text-[#9CA3AF] mx-auto mb-2" />
            <div className="text-sm font-semibold">No guest profiles found</div>
          </div>
        ) : (
          filtered.map((guest) => {
            const activeStays = reservations.filter(
              (r) => r.guestId === guest.id && r.status === 'checked_in'
            ).length;
            return (
              <div
                key={guest.id}
                className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-bold text-[#111827] dark:text-white">
                      {guest.name}
                    </h3>
                    <div className="text-[11.5px] text-[#6B7280] dark:text-slate-400">
                      {guest.nationality} · {guest.tier}
                      {activeStays > 0 ? ' · In House' : ''}
                    </div>
                  </div>
                  <span className="text-[12px] font-mono-tabular font-bold text-[#184232] dark:text-emerald-300">
                    {formatCurrency(guest.lifetimeSpend)}
                  </span>
                </div>

                <div className="text-[12px] text-[#4B5563] dark:text-slate-300 space-y-0.5">
                  <div>{guest.email}</div>
                  <div className="font-mono-tabular text-[#6B7280]">{guest.phone}</div>
                </div>

                <div className="pt-2.5 border-t border-[#EFF2F0] dark:border-slate-800 text-[11.5px] text-[#6B7280] dark:text-slate-400">
                  <span className="font-semibold text-[#374151] dark:text-slate-200">
                    Preferences:
                  </span>{' '}
                  {guest.preferences}
                </div>
                <div className="text-[11px] text-[#6B7280] tabular-nums">
                  {guest.totalStays} stays · Last visit {guest.lastVisit}
                </div>
              </div>
            );
          })
        )}
      </div>

      {addOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">New Guest Profile</h3>
              <button type="button" onClick={() => setAddOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Nationality</label>
                  <input
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Guest Tier</label>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as Guest['tier'])}
                    className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="Standard">Standard</option>
                    <option value="Returning">Returning</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Preferences</label>
                <input
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="Pillow type, floor, dietary..."
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
                >
                  Save Guest
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const CheckInOutView: React.FC = () => {
  const {
    reservations,
    guests,
    properties,
    rooms,
    selectedPropertyId,
    checkInReservation,
    checkOutReservation,
    formatCurrency,
  } = usePms();

  const scoped = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? reservations
        : reservations.filter((r) => r.propertyId === selectedPropertyId),
    [reservations, selectedPropertyId]
  );

  const arrivals = scoped.filter((r) => r.status === 'arriving_today' || r.status === 'confirmed');
  const departures = scoped.filter((r) => r.status === 'checked_in' && r.isDepartureToday);
  const inHouse = scoped.filter((r) => r.status === 'checked_in' && !r.isDepartureToday);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
          Check-in / Check-out Desk
        </h1>
        <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
          Front-desk arrival verification, 11:00 AM departure settlements, and in-house guests
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Arrivals Column */}
        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-lg bg-[#EBF4F0] text-[#184232] flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
                  Arrivals Queue
                </h2>
                <p className="text-[11.5px] text-[#6B7280]">{arrivals.length} guests awaiting check-in</p>
              </div>
            </div>
          </div>

          <div className="divide-y divide-[#EFF2F0] dark:divide-slate-800">
            {arrivals.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6B7280]">
                All scheduled arrivals have checked in.
              </div>
            ) : (
              arrivals.map((res) => {
                const guest = guests.find((g) => g.id === res.guestId);
                const room = rooms.find((r) => r.id === res.roomId);
                const prop = properties.find((p) => p.id === res.propertyId);
                const isRoomReady = room?.status === 'available';
                return (
                  <div key={res.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-bold text-[#111827] dark:text-white">
                          {guest?.name}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[#6B7280]">
                          {res.reference}
                        </span>
                      </div>
                      <div className="text-[12px] text-[#6B7280] dark:text-slate-400 mt-0.5">
                        {prop?.name} · Unit {room?.number} ({room?.status === 'available' ? 'Inspected' : room?.status})
                      </div>
                      {res.notes && (
                        <div className="text-[11px] text-[#6B7280] mt-0.5">{res.notes}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => checkInReservation(res.id)}
                      className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                        isRoomReady
                          ? 'bg-[#184232] hover:bg-[#123326] text-white'
                          : 'bg-[#FAF3E6] hover:bg-[#F3E7D0] text-[#8E692A]'
                      }`}
                    >
                      Check In
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Departures Column */}
        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-lg bg-[#FAF3E6] text-[#B68D45] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" />
            </span>
            <div>
              <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
                Departures Due (11:00 AM)
              </h2>
              <p className="text-[11.5px] text-[#6B7280]">
                {departures.length} check-outs scheduled today
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#EFF2F0] dark:divide-slate-800">
            {departures.length === 0 ? (
              <div className="py-8 text-center text-xs text-[#6B7280]">
                All today&apos;s departures have been settled and dispatched to housekeeping.
              </div>
            ) : (
              departures.map((res) => {
                const guest = guests.find((g) => g.id === res.guestId);
                const room = rooms.find((r) => r.id === res.roomId);
                const prop = properties.find((p) => p.id === res.propertyId);
                return (
                  <div key={res.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13.5px] font-bold text-[#111827] dark:text-white">
                          {guest?.name}
                        </span>
                        <span className="font-mono-tabular text-[11px] text-[#6B7280]">
                          Folio {formatCurrency(res.totalAmount)}
                        </span>
                      </div>
                      <div className="text-[12px] text-[#6B7280] dark:text-slate-400 mt-0.5">
                        {prop?.name} · Unit {room?.number} · {res.nights} nights
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => checkOutReservation(res.id)}
                      className="px-3.5 py-2 rounded-lg bg-[#FAF3E6] hover:bg-[#F3E7D0] text-[#8E692A] border border-[#EBD8B5] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      Settle &amp; Check Out
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Currently In-House */}
      <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
        <h2 className="text-[15px] font-bold text-[#111827] dark:text-white mb-3">
          Currently In-House Guests ({inHouse.length})
        </h2>
        <div className="divide-y divide-[#EFF2F0] dark:divide-slate-800">
          {inHouse.map((res) => {
            const guest = guests.find((g) => g.id === res.guestId);
            const room = rooms.find((r) => r.id === res.roomId);
            const prop = properties.find((p) => p.id === res.propertyId);
            return (
              <div key={res.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[13px] font-semibold text-[#111827] dark:text-white flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#107E54]" />
                    {guest?.name}
                  </div>
                  <div className="text-[11.5px] text-[#6B7280] mt-0.5">
                    {prop?.name} · Unit {room?.number} · Departing {res.checkOutDate}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => checkOutReservation(res.id)}
                  className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 text-xs font-medium hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
                >
                  Early Check Out
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

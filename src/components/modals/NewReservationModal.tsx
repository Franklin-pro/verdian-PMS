import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { BookingSource } from '../../types/pms';
import {
  getBillableRatePeriods,
  getRatePeriodUnitLabel,
} from '../../utils/pricing';

const SOURCES: BookingSource[] = [
  'Direct Website',
  'Corporate & Diplomatic',
  'Booking.com',
  'Airbnb Luxe',
  'Travel Advisors',
];

export const NewReservationModal: React.FC = () => {
  const {
    isNewReservationOpen,
    setNewReservationOpen,
    properties,
    rooms,
    selectedPropertyId,
    createReservation,
    formatCurrency,
  } = usePms();

  const defaultProp =
    selectedPropertyId !== 'all' ? selectedPropertyId : properties[0]?.id ?? 'prop-veridian-grand';

  const [propertyId, setPropertyId] = useState(defaultProp);
  const availableRooms = useMemo(
    () => rooms.filter((r) => r.propertyId === propertyId && r.status !== 'maintenance'),
    [rooms, propertyId]
  );

  const [roomId, setRoomId] = useState(availableRooms[0]?.id ?? '');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkInDate, setCheckInDate] = useState('2026-12-03');
  const [checkOutDate, setCheckOutDate] = useState('2026-12-06');
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [source, setSource] = useState<BookingSource>('Direct Website');
  const [notes, setNotes] = useState('');

  if (!isNewReservationOpen) return null;

  const activeRoom =
    availableRooms.find((r) => r.id === roomId) ?? availableRooms[0] ?? rooms[0];
  const dateDiff =
    (new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) /
    (1000 * 60 * 60 * 24);
  const nights = Number.isFinite(dateDiff) ? Math.max(1, Math.round(dateDiff)) : 0;
  const rateFrequency = activeRoom?.rateFrequency ?? 'daily';
  const billablePeriods = getBillableRatePeriods(checkInDate, checkOutDate, rateFrequency);
  const estimatedTotal = (activeRoom?.nightlyRate ?? 550) * billablePeriods;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !activeRoom) return;
    createReservation({
      propertyId,
      roomId: activeRoom.id,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim() || `${guestName.toLowerCase().replace(/\s+/g, '.')}@guest.com`,
      guestPhone: guestPhone.trim(),
      checkInDate,
      checkOutDate,
      adults,
      children,
      source,
      notes: notes.trim(),
    });
    setGuestName('');
    setGuestEmail('');
    setGuestPhone('');
    setNotes('');
    setNewReservationOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E8ECEA] dark:border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#111827] dark:text-white">
              New Reservation
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-slate-400">
              Create a confirmed booking and generate guest folio automatically.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewReservationOpen(false)}
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Property
              </label>
              <select
                value={propertyId}
                onChange={(e) => {
                  const nextProp = e.target.value;
                  setPropertyId(nextProp);
                  const first = rooms.find(
                    (r) => r.propertyId === nextProp && r.status !== 'maintenance'
                  );
                  if (first) setRoomId(first.id);
                }}
                className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              >
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Room / Suite
              </label>
              <select
                value={activeRoom?.id ?? ''}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              >
                {availableRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.number} · {r.name} ({formatCurrency(r.nightlyRate)} / {getRatePeriodUnitLabel(r.rateFrequency)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Guest Full Name *
              </label>
              <input
                required
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Julianne Vance"
                className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              />
            </div>

            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Guest Email
              </label>
              <input
                type="email"
                value={guestEmail}
                onChange={(e) => setGuestEmail(e.target.value)}
                placeholder="guest@domain.com"
                className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Check-in
              </label>
              <input
                type="date"
                required
                value={checkInDate}
                onChange={(e) => setCheckInDate(e.target.value)}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Check-out
              </label>
              <input
                type="date"
                required
                value={checkOutDate}
                min={checkInDate}
                onChange={(e) => setCheckOutDate(e.target.value)}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Adults
              </label>
              <input
                type="number"
                min={1}
                max={6}
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Children
              </label>
              <input
                type="number"
                min={0}
                max={4}
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
                className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Booking Source
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as BookingSource)}
                className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              >
                {SOURCES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="+1 212 555 0140"
                className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11.5px] font-medium text-[#374151] dark:text-slate-300 mb-1">
              Special Requests / Concierge Notes
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Airport transfer, dietary notes, high floor..."
              className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-white focus:outline-none focus:border-[#184232]"
            />
          </div>

          <div className="pt-2 border-t border-[#EFF2F0] dark:border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-[#6B7280] dark:text-slate-400">
                Estimated Total (
                {rateFrequency === 'daily'
                  ? `${nights} ${nights === 1 ? 'night' : 'nights'}`
                  : `${nights} nights · ${billablePeriods} ${getRatePeriodUnitLabel(rateFrequency)}${billablePeriods === 1 ? '' : 's'} billed`}
                )
              </span>
              <div className="text-lg font-bold text-[#184232] dark:text-emerald-400 tabular-nums">
                {formatCurrency(estimatedTotal)}
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setNewReservationOpen(false)}
                className="px-4 py-2 rounded-lg border border-[#D1D5DB] dark:border-slate-700 text-xs font-medium text-[#374151] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold hover:bg-[#123326] transition-colors"
              >
                Confirm Reservation
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

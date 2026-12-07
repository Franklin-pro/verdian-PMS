import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  BedDouble,
  Building2,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  DollarSign,
  DoorClosed,
  Plus,
  TrendingUp,
} from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { OCCUPANCY_SERIES, REVENUE_SERIES } from '../../data/seedData';
import { getPropertyMonthlyRevenue } from '../../utils/pricing';
import {
  BookingSourcesDonut,
  ExpensesOverviewChart,
  OccupancyRateChart,
  RevenueByPropertyChart,
  RevenueOverviewChart,
} from '../charts/DashboardCharts';

type Granularity = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

export const DashboardView: React.FC = () => {
  const {
    properties,
    rooms,
    reservations,
    guests,
    expenses,
    selectedPropertyId,
    setSelectedPropertyId,
    dateRange,
    setDateRange,
    setNewReservationOpen,
    setActiveSection,
    checkInReservation,
    checkOutReservation,
    formatCurrency,
  } = usePms();

  const [granularity, setGranularity] = useState<Granularity>('Monthly');
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const dateRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setDatePickerOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  // Filtered collections
  const filteredProperties = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? properties
        : properties.filter((p) => p.id === selectedPropertyId),
    [properties, selectedPropertyId]
  );

  const filteredRooms = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? rooms
        : rooms.filter((r) => r.propertyId === selectedPropertyId),
    [rooms, selectedPropertyId]
  );

  const filteredReservations = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? reservations
        : reservations.filter((r) => r.propertyId === selectedPropertyId),
    [reservations, selectedPropertyId]
  );

  const filteredExpenses = useMemo(
    () =>
      selectedPropertyId === 'all'
        ? expenses
        : expenses.filter((e) => e.propertyId === selectedPropertyId),
    [expenses, selectedPropertyId]
  );

  // KPI computations matching baseline screenshot exactly when All Properties selected
  const totalPropertiesCount = filteredProperties.length;
  const totalRoomsCount = filteredRooms.length;
  const occupiedRoomsCount = filteredRooms.filter((r) => r.status === 'occupied').length;
  const availableRoomsCount = filteredRooms.filter((r) => r.status === 'available').length;
  const activeReservationsCount = filteredReservations.filter(
    (r) => r.status === 'checked_in' || r.status === 'arriving_today' || r.status === 'confirmed'
  ).length;
  const todaysCheckIns = filteredReservations.filter((r) => r.isArrivalToday && r.status === 'arriving_today');
  const todaysCheckOuts = filteredReservations.filter((r) => r.isDepartureToday && r.status === 'checked_in');
  const totalRevenue = filteredProperties.reduce(
    (total, property) => total + getPropertyMonthlyRevenue(property.id, rooms),
    0
  );

  // Scale time-series proportionally when filtering to a single property
  const portfolioScale = useMemo(() => {
    const allTotal = properties.reduce(
      (total, property) => total + getPropertyMonthlyRevenue(property.id, rooms),
      0
    );
    if (selectedPropertyId === 'all' || allTotal === 0) return 1;
    return totalRevenue / allTotal;
  }, [properties, rooms, selectedPropertyId, totalRevenue]);

  const revenueChartData = useMemo(() => {
    const base = REVENUE_SERIES[granularity];
    return base.map((pt, idx) => {
      // Reflect live delta on the latest point when Monthly is selected
      const isLast = idx === base.length - 1 && granularity === 'Monthly';
      const scaledRev = isLast ? totalRevenue : Math.round(pt.revenue * portfolioScale);
      const scaledExp = Math.round(pt.expenses * portfolioScale);
      return {
        label: pt.label,
        revenue: scaledRev,
        expenses: scaledExp,
      };
    });
  }, [granularity, portfolioScale, totalRevenue]);

  const occupancyChartData = useMemo(() => {
    if (selectedPropertyId === 'all') return OCCUPANCY_SERIES;
    const target = filteredProperties[0]?.occupancyTarget ?? 82;
    const shift = target - 84;
    return OCCUPANCY_SERIES.map((pt) => ({
      label: pt.label,
      rate: Math.min(99, Math.max(52, pt.rate + shift)),
    }));
  }, [selectedPropertyId, filteredProperties]);

  const revenueByProperty = useMemo(
    () =>
      properties.map((p) => ({
        id: p.id,
        name: p.name,
        shortName: p.shortName,
        revenue: getPropertyMonthlyRevenue(p.id, rooms),
      })),
    [properties, rooms]
  );

  const bookingSourcesData = useMemo(() => {
    const colors: Record<string, string> = {
      'Direct Website': '#107E54',
      'Corporate & Diplomatic': '#184232',
      'Booking.com': '#C49B56',
      'Airbnb Luxe': '#4E9F7D',
      'Travel Advisors': '#D6BE92',
    };
    const counts: Record<string, number> = {
      'Direct Website': 0,
      'Corporate & Diplomatic': 0,
      'Booking.com': 0,
      'Airbnb Luxe': 0,
      'Travel Advisors': 0,
    };
    filteredReservations.forEach((r) => {
      if (r.status !== 'cancelled') {
        counts[r.source] = (counts[r.source] ?? 0) + 1;
      }
    });
    return Object.entries(counts)
      .filter(([, count]) => count > 0)
      .map(([label, count]) => ({
        label,
        count,
        color: colors[label] ?? '#184232',
      }));
  }, [filteredReservations]);

  const expensesByCategory = useMemo(() => {
    const cats = ['Staff & Payroll', 'Housekeeping', 'Utilities', 'Maintenance', 'F&B Supply'];
    return cats.map((cat) => ({
      category: cat,
      amount: filteredExpenses
        .filter((e) => e.category === cat)
        .reduce((sum, e) => sum + e.amount, 0),
    }));
  }, [filteredExpenses]);

  return (
    <div className="space-y-5">
      {/* Page Title & Controls Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white leading-tight">
            Executive Overview
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Real-time portfolio performance, occupancy, and daily reception pulse.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {/* Date Range Picker */}
          <div ref={dateRef} className="relative">
            <button
              type="button"
              onClick={() => setDatePickerOpen((o) => !o)}
              className="h-9 px-3.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-[12.5px] text-[#6B7280] dark:text-slate-300 hover:border-[#184232] flex items-center gap-2.5 whitespace-nowrap transition-colors"
            >
              <span>
                {dateRange.startDate && dateRange.endDate
                  ? `${dateRange.startDate} → ${dateRange.endDate}`
                  : 'Start date  →  End date'}
              </span>
              <Calendar className="w-3.5 h-3.5 text-[#9CA3AF]" />
            </button>

            {datePickerOpen && (
              <div className="absolute right-0 mt-1.5 w-72 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-xl shadow-lg p-3.5 z-40 space-y-3">
                <div className="text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
                  Quick Presets
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Q4 2026', start: '', end: '' },
                    { label: 'Last 30 Days', start: '2026-11-03', end: '2026-12-03' },
                    { label: 'December 2026', start: '2026-12-01', end: '2026-12-31' },
                    { label: 'Full Year 2026', start: '2026-01-01', end: '2026-12-31' },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setDateRange({
                          startDate: preset.start,
                          endDate: preset.end,
                          presetLabel: preset.label,
                        });
                        setDatePickerOpen(false);
                      }}
                      className={`px-2.5 py-1.5 text-[11.5px] rounded-md text-left font-medium transition-colors ${
                        dateRange.presetLabel === preset.label
                          ? 'bg-[#ECF5F1] text-[#184232] dark:bg-emerald-950/60 dark:text-emerald-300'
                          : 'bg-[#F8F9F8] dark:bg-slate-800 text-[#374151] dark:text-slate-300 hover:bg-[#EFF2F0]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <div className="pt-2 border-t border-[#EFF2F0] dark:border-slate-800 grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10.5px] text-[#6B7280] mb-1">Start</label>
                    <input
                      type="date"
                      value={dateRange.startDate}
                      onChange={(e) =>
                        setDateRange({
                          ...dateRange,
                          startDate: e.target.value,
                          presetLabel: 'Custom',
                        })
                      }
                      className="w-full h-8 px-2 text-[11px] rounded border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] text-[#6B7280] mb-1">End</label>
                    <input
                      type="date"
                      value={dateRange.endDate}
                      onChange={(e) =>
                        setDateRange({
                          ...dateRange,
                          endDate: e.target.value,
                          presetLabel: 'Custom',
                        })
                      }
                      className="w-full h-8 px-2 text-[11px] rounded border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Property Filter */}
          <div className="relative">
            <select
              aria-label="Filter dashboard by property"
              value={selectedPropertyId}
              onChange={(e) => setSelectedPropertyId(e.target.value)}
              className="h-9 pl-3 pr-8 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-[12.5px] font-medium text-[#111827] dark:text-white appearance-none cursor-pointer focus:outline-none focus:border-[#184232]"
            >
              <option value="all">All Properties</option>
              {properties.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Primary Action */}
          <button
            type="button"
            onClick={() => setNewReservationOpen(true)}
            className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#184232]"
          >
            <Plus className="w-3.5 h-3.5" />
            New Reservation
          </button>
        </div>
      </div>

      {/* 8-Card KPI Grid (4 columns x 2 rows) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. TOTAL PROPERTIES */}
        <button
          type="button"
          onClick={() => setActiveSection('properties')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#C5D5CD] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Total Properties
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#EBF4F0] dark:bg-emerald-950/60 text-[#184232] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {totalPropertiesCount}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7F0] dark:bg-emerald-950/60 text-[#0E7A50] dark:text-emerald-300 font-semibold tabular-nums">
              <TrendingUp className="w-3 h-3" /> +1
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">this quarter</span>
          </div>
        </button>

        {/* 2. TOTAL ROOMS / UNITS */}
        <button
          type="button"
          onClick={() => setActiveSection('rooms')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#C5D5CD] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Total Rooms / Units
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#EBF4F0] dark:bg-emerald-950/60 text-[#184232] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <BedDouble className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {totalRoomsCount}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7F0] dark:bg-emerald-950/60 text-[#0E7A50] dark:text-emerald-300 font-semibold tabular-nums">
              <TrendingUp className="w-3 h-3" /> +4.2%
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">vs last period</span>
          </div>
        </button>

        {/* 3. OCCUPIED ROOMS */}
        <button
          type="button"
          onClick={() => setActiveSection('rooms')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#C5D5CD] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Occupied Rooms
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#EBF4F0] dark:bg-emerald-950/60 text-[#184232] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <DoorClosed className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {occupiedRoomsCount}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7F0] dark:bg-emerald-950/60 text-[#0E7A50] dark:text-emerald-300 font-semibold tabular-nums">
              <TrendingUp className="w-3 h-3" /> +6.8%
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">vs last period</span>
          </div>
        </button>

        {/* 4. AVAILABLE ROOMS */}
        <button
          type="button"
          onClick={() => setActiveSection('rooms')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#C5D5CD] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Available Rooms
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#EBF4F0] dark:bg-emerald-950/60 text-[#184232] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {availableRoomsCount}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="px-2 py-0.5 rounded-md bg-[#F1F3F2] dark:bg-slate-800 text-[#4B5563] dark:text-slate-300 font-medium">
              Ready now
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">inspected</span>
          </div>
        </button>

        {/* 5. ACTIVE RESERVATIONS */}
        <button
          type="button"
          onClick={() => setActiveSection('reservations')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#C5D5CD] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Active Reservations
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#EBF4F0] dark:bg-emerald-950/60 text-[#184232] dark:text-emerald-300 flex items-center justify-center shrink-0">
              <CalendarCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {activeReservationsCount}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7F0] dark:bg-emerald-950/60 text-[#0E7A50] dark:text-emerald-300 font-semibold tabular-nums">
              <TrendingUp className="w-3 h-3" /> +12.4%
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">vs last period</span>
          </div>
        </button>

        {/* 6. TODAY'S CHECK-INS */}
        <button
          type="button"
          onClick={() => setActiveSection('checkin')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#E2D3B7] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Today&apos;s Check-ins
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#FAF3E6] dark:bg-amber-950/50 text-[#B68D45] dark:text-amber-300 flex items-center justify-center shrink-0">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {todaysCheckIns.length}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="px-2 py-0.5 rounded-md bg-[#F1F3F2] dark:bg-slate-800 text-[#4B5563] dark:text-slate-300 font-medium">
              Scheduled
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">arrivals today</span>
          </div>
        </button>

        {/* 7. TODAY'S CHECK-OUTS */}
        <button
          type="button"
          onClick={() => setActiveSection('checkin')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#E2D3B7] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Today&apos;s Check-outs
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#FAF3E6] dark:bg-amber-950/50 text-[#B68D45] dark:text-amber-300 flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {todaysCheckOuts.length}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="px-2 py-0.5 rounded-md bg-[#F1F3F2] dark:bg-slate-800 text-[#4B5563] dark:text-slate-300 font-medium">
              Due 11:00 AM
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">departures</span>
          </div>
        </button>

        {/* 8. TOTAL REVENUE */}
        <button
          type="button"
          onClick={() => setActiveSection('reports')}
          className="text-left bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 hover:border-[#E2D3B7] dark:hover:border-slate-700 transition-colors"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#6B7280] dark:text-slate-400 uppercase">
              Estimated Monthly Revenue
            </span>
            <span className="w-9 h-9 rounded-lg bg-[#FAF3E6] dark:bg-amber-950/50 text-[#B68D45] dark:text-amber-300 flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
          <div className="text-[26px] font-bold text-[#111827] dark:text-white tabular-nums leading-none mt-1 mb-3.5">
            {formatCurrency(totalRevenue)}
          </div>
          <div className="flex items-center gap-2 text-[11.5px]">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7F0] dark:bg-emerald-950/60 text-[#0E7A50] dark:text-emerald-300 font-semibold tabular-nums">
              <TrendingUp className="w-3 h-3" /> +14.2%
            </span>
            <span className="text-[#6B7280] dark:text-slate-400">vs last period</span>
          </div>
        </button>
      </div>

      {/* Primary Charts Row: Revenue Overview (8 cols) + Occupancy Rate (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
                Revenue Overview
              </h2>
              <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
                Occupied-unit rent estimate vs operating expenses
              </p>
            </div>
            <div className="inline-flex items-center bg-[#F5F6F5] dark:bg-slate-800 p-0.5 rounded-lg border border-[#EAECEB] dark:border-slate-700 self-start">
              {(['Daily', 'Weekly', 'Monthly', 'Yearly'] as Granularity[]).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setGranularity(tab)}
                  className={`px-3 py-1 text-[11.5px] rounded-md transition-colors whitespace-nowrap ${
                    granularity === tab
                      ? 'bg-white dark:bg-slate-900 text-[#111827] dark:text-white font-semibold shadow-2xs'
                      : 'text-[#6B7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white font-medium'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <RevenueOverviewChart data={revenueChartData} formatCurrency={formatCurrency} />
        </section>

        <section className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="mb-4">
            <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
              Occupancy Rate
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
              Portfolio occupancy percentage trend
            </p>
          </div>
          <OccupancyRateChart data={occupancyChartData} />
        </section>
      </div>

      {/* Secondary Analytics Row: Revenue by Property | Booking Sources | Expenses Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="mb-3">
            <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
              Revenue by Property
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
              Monthly rent estimate from occupied units
            </p>
          </div>
          <RevenueByPropertyChart
            items={revenueByProperty}
            formatCurrency={formatCurrency}
            onSelectProperty={(id) =>
              setSelectedPropertyId(selectedPropertyId === id ? 'all' : id)
            }
          />
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="mb-2">
            <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
              Booking Sources
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
              Reservation channel mix
            </p>
          </div>
          <BookingSourcesDonut slices={bookingSourcesData} />
        </section>

        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="mb-2">
            <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
              Expenses Overview
            </h2>
            <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
              Spend by operational category
            </p>
          </div>
          <ExpensesOverviewChart
            categories={expensesByCategory}
            formatCurrency={formatCurrency}
          />
        </section>
      </div>

      {/* Below-the-Fold Daily Reception Pulse */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Arrivals & Departures Quick Desk */}
        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
                Daily Reception Pulse
              </h2>
              <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
                Scheduled check-ins and check-outs requiring front-desk action
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('checkin')}
              className="text-xs font-semibold text-[#184232] dark:text-emerald-300 hover:underline whitespace-nowrap"
            >
              Open Reception Desk
            </button>
          </div>

          {todaysCheckIns.length === 0 && todaysCheckOuts.length === 0 ? (
            <div className="py-8 text-center text-xs text-[#6B7280] dark:text-slate-400">
              All scheduled arrivals and departures for today have been processed.
            </div>
          ) : (
            <div className="divide-y divide-[#EFF2F0] dark:divide-slate-800">
              {todaysCheckIns.map((res) => {
                const guest = guests.find((g) => g.id === res.guestId);
                const room = rooms.find((r) => r.id === res.roomId);
                const prop = properties.find((p) => p.id === res.propertyId);
                return (
                  <div
                    key={res.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#111827] dark:text-white truncate">
                        {guest?.name}
                      </div>
                      <div className="text-[11.5px] text-[#6B7280] dark:text-slate-400 truncate">
                        Arrival · {prop?.name} · Unit {room?.number} · {res.reference}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => checkInReservation(res.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      Check In
                    </button>
                  </div>
                );
              })}

              {todaysCheckOuts.map((res) => {
                const guest = guests.find((g) => g.id === res.guestId);
                const room = rooms.find((r) => r.id === res.roomId);
                const prop = properties.find((p) => p.id === res.propertyId);
                return (
                  <div
                    key={res.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[#111827] dark:text-white truncate">
                        {guest?.name}
                      </div>
                      <div className="text-[11.5px] text-[#6B7280] dark:text-slate-400 truncate">
                        Departure Due 11:00 AM · {prop?.name} · Unit {room?.number}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => checkOutReservation(res.id)}
                      className="px-3 py-1.5 rounded-lg bg-[#FAF3E6] hover:bg-[#F3E7D0] text-[#8E692A] border border-[#EBD8B5] text-[11.5px] font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      Check Out
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Recent Bookings Ledger Preview */}
        <section className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-[15px] font-bold text-[#111827] dark:text-white">
                Active Stays &amp; Upcoming
              </h2>
              <p className="text-[12px] text-[#6B7280] dark:text-slate-400">
                Latest portfolio reservations across connected properties
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveSection('reservations')}
              className="text-xs font-semibold text-[#184232] dark:text-emerald-300 hover:underline whitespace-nowrap"
            >
              View All
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
                  <th className="pb-2.5 pr-3">Ref</th>
                  <th className="pb-2.5 pr-3">Guest</th>
                  <th className="pb-2.5 pr-3">Unit</th>
                  <th className="pb-2.5 pr-3">Dates</th>
                  <th className="pb-2.5 text-right">Folio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12px]">
                {filteredReservations.slice(0, 5).map((res) => {
                  const guest = guests.find((g) => g.id === res.guestId);
                  const room = rooms.find((r) => r.id === res.roomId);
                  return (
                    <tr
                      key={res.id}
                      onClick={() => setActiveSection('reservations')}
                      className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 pr-3 font-mono-tabular font-medium text-[#184232] dark:text-emerald-300 whitespace-nowrap">
                        {res.reference}
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-[#111827] dark:text-white truncate max-w-[140px]">
                        {guest?.name}
                      </td>
                      <td className="py-2.5 pr-3 text-[#6B7280] dark:text-slate-400 whitespace-nowrap">
                        {room?.number}
                      </td>
                      <td className="py-2.5 pr-3 text-[#6B7280] dark:text-slate-400 font-mono-tabular whitespace-nowrap">
                        {res.checkInDate.slice(5)} → {res.checkOutDate.slice(5)}
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold text-[#111827] dark:text-white whitespace-nowrap">
                        {formatCurrency(res.totalAmount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

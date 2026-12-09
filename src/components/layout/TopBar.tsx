import React, { useMemo, useRef, useState, useEffect } from 'react';
import {
  Bell,
  Building2,
  Check,
  ChevronDown,
  HelpCircle,
  Menu,
  Moon,
  PanelLeft,
  RotateCcw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { SECTION_TITLES } from './Sidebar';
import { NavSectionId } from '../../types/pms';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    activeSection,
    setActiveSection,
    selectedPropertyId,
    setSelectedPropertyId,
    searchQuery,
    setSearchQuery,
    sidebarCollapsed,
    setSidebarCollapsed,
    properties,
    guests,
    rooms,
    reservations,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    settings,
    updateSettings,
    resetDemoData,
    currentRole,
    canAccessSection,
  } = usePms();

  const [notifOpen, setNotifOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target as Node))
        setAccountOpen(false);
      if (searchRef.current && !searchRef.current.contains(e.target as Node))
        setSearchFocused(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results: { label: string; sub: string; section: NavSectionId }[] = [];

    guests
      .filter((g) => g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((g) => {
        results.push({ label: g.name, sub: `Guest · ${g.tier}`, section: 'guests' });
      });

    reservations
      .filter((r) => r.reference.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((r) => {
        const guest = guests.find((g) => g.id === r.guestId);
        results.push({
          label: r.reference,
          sub: `Reservation · ${guest?.name ?? 'Guest'}`,
          section: 'reservations',
        });
      });

    rooms
      .filter((rm) => rm.number.toLowerCase().includes(q) || rm.name.toLowerCase().includes(q))
      .slice(0, 3)
      .forEach((rm) => {
        results.push({
          label: `${rm.number} — ${rm.name}`,
          sub: `Unit · ${rm.status}`,
          section: 'rooms',
        });
      });

    properties
      .filter((p) => p.name.toLowerCase().includes(q) || p.location.toLowerCase().includes(q))
      .slice(0, 2)
      .forEach((p) => {
        results.push({ label: p.name, sub: `Property · ${p.location}`, section: 'properties' });
      });

    return results.slice(0, 7);
  }, [searchQuery, guests, reservations, rooms, properties]);

  return (
    <header className="sticky top-0 z-30 h-14 bg-white dark:bg-slate-900 border-b border-[#E8ECEA] dark:border-slate-800 px-4 lg:px-6 flex items-center justify-between gap-4">
      {/* Left: Collapse Toggle + Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden w-8 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center text-[#4B5563] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
          aria-label="Open menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:flex w-8 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 items-center justify-center text-[#4B5563] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-800 transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center text-[13px] whitespace-nowrap truncate">
          <button
            type="button"
            onClick={() => setActiveSection('dashboard')}
            className="text-[#6B7280] dark:text-slate-400 hover:text-[#111827] dark:hover:text-white transition-colors"
          >
            Veridian PMS
          </button>
          <span className="text-[#9CA3AF] mx-2">/</span>
          <span className="font-medium text-[#111827] dark:text-white">
            {SECTION_TITLES[activeSection]}
          </span>
        </div>
      </div>

      {/* Right: Search, Property Selector, Bell, Help, Account */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Global Search */}
        <div ref={searchRef} className="relative hidden md:block">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search guests, rooms, refs..."
            className="w-56 xl:w-64 h-9 pl-8 pr-7 text-[12.5px] bg-[#F8F9F8] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 rounded-lg text-[#111827] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-[#184232] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 mt-1.5 w-80 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50">
              {searchResults.length === 0 ? (
                <div className="px-3.5 py-3 text-xs text-[#6B7280] dark:text-slate-400">
                  No matches for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                searchResults.map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveSection(res.section);
                      setSearchFocused(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F5F7F6] dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-[#111827] dark:text-white truncate">
                      {res.label}
                    </span>
                    <span className="text-[11px] text-[#6B7280] dark:text-slate-400 shrink-0">
                      {res.sub}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Property Switcher */}
        <div className="relative hidden sm:flex items-center">
          <Building2 className="w-3.5 h-3.5 text-[#6B7280] absolute left-2.5 pointer-events-none" />
          <select
            aria-label="Select active property"
            value={selectedPropertyId}
            onChange={(e) => setSelectedPropertyId(e.target.value)}
            className="h-9 pl-8 pr-7 text-[12.5px] font-medium bg-white dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 rounded-lg text-[#111827] dark:text-white appearance-none cursor-pointer focus:outline-none focus:border-[#184232] transition-colors"
          >
            <option value="all">All Properties</option>
            {properties.map((prop) => (
              <option key={prop.id} value={prop.id}>
                {prop.name}
              </option>
            ))}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] absolute right-2 pointer-events-none" />
        </div>

        {/* Notifications */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            className="relative w-9 h-9 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center text-[#374151] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-800 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-xl shadow-lg overflow-hidden z-50">
              <div className="px-4 py-2.5 border-b border-[#E8ECEA] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-[#111827] dark:text-white">
                  Reception & Ops Alerts
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[11px] font-medium text-[#184232] dark:text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <Check className="w-3 h-3" /> Mark all read
                  </button>
                )}
              </div>
              <div className="divide-y divide-[#EFF2F0] dark:divide-slate-800 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      setActiveSection(n.targetSection);
                      setNotifOpen(false);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F7F8F7] dark:hover:bg-slate-800 transition-colors ${
                      n.unread ? 'bg-[#F4FAF7] dark:bg-emerald-950/20' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111827] dark:text-white">
                        {n.title}
                      </span>
                      <span className="text-[10.5px] text-[#6B7280] shrink-0">{n.time}</span>
                    </div>
                    <p className="text-[11.5px] text-[#4B5563] dark:text-slate-400 mt-0.5 leading-snug">
                      {n.detail}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Help Button */}
        <button
          type="button"
          onClick={() => setHelpOpen(true)}
          className="w-9 h-9 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center text-[#374151] dark:text-slate-300 hover:bg-[#F9FAFB] dark:hover:bg-slate-800 transition-colors"
          aria-label="Suite Help"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* User Profile */}
        <div ref={accountRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen((o) => !o)}
            className="flex items-center gap-2.5 pl-1 pr-1.5 py-1 rounded-lg hover:bg-[#F5F7F6] dark:hover:bg-slate-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-[#184232] text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {currentRole?.slice(0, 2).toUpperCase() ?? 'U'}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-[12.5px] font-semibold text-[#111827] dark:text-white leading-tight whitespace-nowrap">
                Demo {currentRole}
              </div>
              <div className="text-[11px] text-[#6B7280] dark:text-slate-400 leading-tight whitespace-nowrap">
                {currentRole ?? 'User'}
              </div>
            </div>
          </button>

          {accountOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50">
              <div className="px-3.5 py-2 border-b border-[#EFF2F0] dark:border-slate-800">
                <div className="text-xs font-semibold text-[#111827] dark:text-white">
                  Demo {currentRole}
                </div>
                <div className="text-[11px] text-[#6B7280] dark:text-slate-400">
                  {currentRole ? `${currentRole.toLowerCase().replaceAll(' ', '.')}@demo.com` : 'Signed out'}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' });
                  setAccountOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#374151] dark:text-slate-300 hover:bg-[#F5F7F6] dark:hover:bg-slate-800 flex items-center gap-2"
              >
                {settings.theme === 'light' ? (
                  <Moon className="w-3.5 h-3.5" />
                ) : (
                  <Sun className="w-3.5 h-3.5" />
                )}
                Switch to {settings.theme === 'light' ? 'Dark' : 'Light'} Mode
              </button>
              {canAccessSection('settings') && <button
                type="button"
                onClick={() => {
                  setActiveSection('settings');
                  setAccountOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#374151] dark:text-slate-300 hover:bg-[#F5F7F6] dark:hover:bg-slate-800"
              >
                Suite Settings
              </button>}
              {currentRole === 'Owner' && <button
                type="button"
                onClick={() => {
                  resetDemoData();
                  setAccountOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#DC2626] hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Baseline Portfolio
              </button>}
              <button
                type="button"
                onClick={() => {
                  setActiveSection('login');
                  setAccountOpen(false);
                }}
                className="w-full px-3.5 py-2 text-left text-xs text-[#374151] dark:text-slate-300 hover:bg-[#F5F7F6] dark:hover:bg-slate-800"
              >
                Log Out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Search */}
      <div className="fixed inset-0 z-40 bg-black/40 flex items-center justify-center p-4 md:hidden">
        <div ref={searchRef} className="relative w-full max-w-md">
          <Search className="w-3.5 h-3.5 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search guests, rooms, refs..."
            className="w-full h-9 pl-8 pr-7 text-[12.5px] bg-[#F8F9F8] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 rounded-lg text-[#111827] dark:text-white placeholder:text-[#9CA3AF] focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:border-[#184232] transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#111827]"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          {searchFocused && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 mt-1.5 w-full bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-xl shadow-lg py-1.5 z-50">
              {searchResults.length === 0 ? (
                <div className="px-3.5 py-3 text-xs text-[#6B7280] dark:text-slate-400">
                  No matches for &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                searchResults.map((res, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveSection(res.section);
                      setSearchFocused(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#F5F7F6] dark:hover:bg-slate-800 flex items-center justify-between gap-2"
                  >
                    <span className="text-xs font-medium text-[#111827] dark:text-white truncate">
                      {res.label}
                    </span>
                    <span className="text-[11px] text-[#6B7280] dark:text-slate-400 shrink-0">
                      {res.sub}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Help Modal */}
      {helpOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-[#111827] dark:text-white">
                Veridian PMS Hospitality Guide
              </h3>
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="p-1 rounded-lg text-[#6B7280] hover:bg-[#F3F4F6] dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-[#4B5563] dark:text-slate-300 leading-relaxed">
              <p>
                <strong>Live Property Filtering:</strong> Use the top property selector to switch
                between all 5 properties or drill down into an individual estate across every
                screen.
              </p>
              <p>
                <strong>Connected Operations:</strong> Checking a guest out automatically updates
                unit availability, settles the folio, and dispatches a turnover task to Housekeeping.
              </p>
              <p>
                <strong>Financial Exports:</strong> Visit Reports &amp; Analytics to export real
                portfolio CSV ledgers.
              </p>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setHelpOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-medium hover:bg-[#123326]"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

import React from 'react';
import {
  BarChart3,
  BedDouble,
  Building2,
  CalendarDays,
  CreditCard,
  DollarSign,
  FileText,
  KeyRound,
  LayoutGrid,
  Settings,
  ShieldCheck,
  Sparkles,
  UserCog,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { NavSectionId } from '../../types/pms';

interface NavItemConfig {
  id: NavSectionId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_GROUPS: NavItemConfig[][] = [
  [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'properties', label: 'Properties', icon: Building2 },
    { id: 'rooms', label: 'Rooms & Apartments', icon: BedDouble },
    { id: 'reservations', label: 'Reservations', icon: CalendarDays },
    { id: 'guests', label: 'Guests', icon: Users },
    { id: 'checkin', label: 'Check-in / Check-out', icon: KeyRound },
  ],
  [
    { id: 'housekeeping', label: 'Housekeeping', icon: Sparkles },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  ],
  [
    { id: 'invoices', label: 'Invoices', icon: FileText },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'expenses', label: 'Expenses', icon: DollarSign },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  ],
  [
    { id: 'staff', label: 'Staff & Users', icon: UserCog },
    { id: 'roles', label: 'Roles & Permissions', icon: ShieldCheck },
    { id: 'settings', label: 'Settings', icon: Settings },
  ],
];

export const SECTION_TITLES: Record<NavSectionId, string> = {
  dashboard: 'Dashboard',
  properties: 'Properties',
  rooms: 'Rooms & Apartments',
  reservations: 'Reservations',
  guests: 'Guests',
  checkin: 'Check-in / Check-out',
  housekeeping: 'Housekeeping',
  maintenance: 'Maintenance',
  invoices: 'Invoices',
  payments: 'Payments',
  expenses: 'Expenses',
  reports: 'Reports & Analytics',
  staff: 'Staff & Users',
  roles: 'Roles & Permissions',
  settings: 'Settings',
  login: 'Sign In',
};

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const {
    activeSection,
    setActiveSection,
    sidebarCollapsed,
    properties,
    syncAllProperties,
    canAccessSection,
  } = usePms();

  const handleSelect = (id: NavSectionId) => {
    setActiveSection(id);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-[#E8ECEA] dark:border-slate-800 select-none">
      {/* Brand Header */}
      <div className="h-14 px-4 flex items-center justify-between border-b border-transparent shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#184232] rounded-lg"
        >
          <div className="w-8 h-8 rounded-lg bg-[#184232] text-white flex items-center justify-center font-bold text-sm shrink-0">
            V
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="text-[13.5px] font-bold tracking-tight text-[#111827] dark:text-white leading-tight whitespace-nowrap">
                Veridian PMS
              </div>
              <div className="text-[11px] font-medium text-[#B48D48] leading-tight whitespace-nowrap">
                Hospitality Suite
              </div>
            </div>
          )}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Close navigation menu"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-2 space-y-1" aria-label="Primary Navigation">
        {NAV_GROUPS.map((group) => group.filter((item) => canAccessSection(item.id))).filter((group) => group.length > 0).map((group, groupIdx) => (
          <React.Fragment key={groupIdx}>
            {groupIdx > 0 && (
              <div className="my-2 border-t border-[#EFF2F0] dark:border-slate-800 mx-1" />
            )}
            <div className="space-y-0.5">
              {group.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    title={sidebarCollapsed ? item.label : undefined}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#184232] whitespace-nowrap ${
                      isActive
                        ? 'bg-[#ECF5F1] text-[#184232] font-semibold dark:bg-[#184232]/30 dark:text-emerald-300'
                        : 'text-[#374151] font-medium hover:bg-[#F5F7F6] hover:text-[#111827] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                  >
                    <Icon
                      className={`w-[16px] h-[16px] shrink-0 ${
                        isActive
                          ? 'text-[#184232] dark:text-emerald-300'
                          : 'text-[#6B7280] dark:text-slate-400'
                      }`}
                    />
                    {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </React.Fragment>
        ))}
      </nav>

      {/* Bottom Multi-Property Sync Card */}
      {!sidebarCollapsed && (
        <div className="p-3 shrink-0">
          <button
            type="button"
            onClick={syncAllProperties}
            className="w-full text-left p-3 rounded-xl bg-[#F2F7F5] hover:bg-[#E8F1ED] border border-[#E1ECE7] dark:bg-slate-800/80 dark:border-slate-700 dark:hover:bg-slate-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#184232]"
          >
            <div className="text-[12px] font-semibold text-[#111827] dark:text-white">
              Multi-Property Sync
            </div>
            <div className="text-[11px] text-[#6B7280] dark:text-slate-400 mt-0.5">
              {properties.length} active properties connected
            </div>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-[width] duration-200 ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[224px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[240px] max-w-[80vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};

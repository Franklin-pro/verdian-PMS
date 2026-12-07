import React, { useState } from 'react';
import { Moon, Plus, RotateCcw, ShieldCheck, Sun, X } from 'lucide-react';
import { usePms } from '../../context/PmsContext';
import { RolePermissionMatrix, StaffMember } from '../../types/pms';

export const StaffView: React.FC = () => {
  const { staff, properties, addStaffMember, toggleStaffShift } = usePms();
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<StaffMember['role']>('Front Desk');
  const [propertyId, setPropertyId] = useState<string>('all');
  const [shift, setShift] = useState('08:00 – 16:00');

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addStaffMember({
      name: name.trim(),
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '.')}@veridianpms.com`,
      role,
      propertyId,
      shift,
      status: 'On Duty',
    });
    setName('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
            Staff &amp; Users
          </h1>
          <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
            Hospitality leadership, front-desk concierges, housekeeping leads, and engineering shifts
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="h-9 px-4 rounded-lg bg-[#184232] hover:bg-[#123326] text-white text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap self-start"
        >
          <Plus className="w-3.5 h-3.5" />
          Invite Team Member
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {staff.map((member) => {
          const propName =
            member.propertyId === 'all'
              ? 'All Portfolio Properties'
              : properties.find((p) => p.id === member.propertyId)?.name ?? 'Assigned Property';
          return (
            <div
              key={member.id}
              className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-[#184232] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {member.initials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-bold text-[#111827] dark:text-white truncate">
                    {member.name}
                  </div>
                  <div className="text-[12px] font-medium text-[#B48D48]">{member.role}</div>
                  <div className="text-[11.5px] text-[#6B7280] truncate mt-0.5">{member.email}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#EFF2F0] dark:border-slate-800 flex items-center justify-between gap-2 text-[11.5px]">
                <div className="text-[#6B7280] dark:text-slate-400 truncate">
                  {propName} · {member.shift}
                </div>
                <button
                  type="button"
                  onClick={() => toggleStaffShift(member.id)}
                  className={`px-2.5 py-1 rounded-md font-semibold shrink-0 transition-colors ${
                    member.status === 'On Duty'
                      ? 'bg-[#E6F7F0] text-[#0E7A50]'
                      : 'bg-[#F1F3F2] text-[#4B5563]'
                  }`}
                >
                  {member.status}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Invite Staff Member</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="w-4 h-4 text-[#6B7280]" />
              </button>
            </div>
            <form onSubmit={handleInvite} className="space-y-3">
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Full Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Work Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as StaffMember['role'])}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="General Manager">General Manager</option>
                    <option value="Front Desk">Front Desk</option>
                    <option value="Housekeeping Lead">Housekeeping Lead</option>
                    <option value="Chief Engineer">Chief Engineer</option>
                    <option value="Financial Controller">Financial Controller</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11.5px] font-medium mb-1">Assignment</label>
                  <select
                    value={propertyId}
                    onChange={(e) => setPropertyId(e.target.value)}
                    className="w-full h-9 px-2.5 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                  >
                    <option value="all">All Properties</option>
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11.5px] font-medium mb-1">Shift Schedule</label>
                <input
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[#D1D5DB] text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#184232] text-white text-xs font-semibold"
                >
                  Send Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export const RolesView: React.FC = () => {
  const { roles, toggleRolePermission } = usePms();

  const permColumns: { key: keyof RolePermissionMatrix['permissions']; label: string }[] = [
    { key: 'viewFinancials', label: 'Financials' },
    { key: 'manageReservations', label: 'Reservations' },
    { key: 'checkInOut', label: 'Check-In/Out' },
    { key: 'housekeepingControl', label: 'Housekeeping' },
    { key: 'maintenanceDispatch', label: 'Maintenance' },
    { key: 'manageStaffRoles', label: 'Staff Admin' },
    { key: 'exportReports', label: 'CSV Exports' },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
          Roles &amp; Permissions
        </h1>
        <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
          Configure role-based access capabilities across all portfolio properties
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#EFF2F0] dark:border-slate-800 text-[11px] font-semibold text-[#6B7280]">
              <th className="py-3.5 px-4">Role</th>
              {permColumns.map((col) => (
                <th key={col.key} className="py-3.5 px-3 text-center whitespace-nowrap">
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EFF2F0] dark:divide-slate-800 text-[12.5px]">
            {roles.map((r) => (
              <tr key={r.role} className="hover:bg-[#F8FAF9] dark:hover:bg-slate-800/60">
                <td className="py-3.5 px-4 max-w-[260px]">
                  <div className="font-bold text-[#111827] dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#184232]" />
                    {r.role}
                  </div>
                  <div className="text-[11px] text-[#6B7280] mt-0.5">{r.description}</div>
                </td>
                {permColumns.map((col) => {
                  const enabled = r.permissions[col.key];
                  return (
                    <td key={col.key} className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        disabled={r.role === 'Owner'}
                        onClick={() => toggleRolePermission(r.role, col.key)}
                        aria-label={`Toggle ${col.label} for ${r.role}`}
                        className={`w-8 h-5 rounded-full transition-colors inline-flex items-center px-0.5 ${
                          enabled ? 'bg-[#184232]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                        } ${r.role === 'Owner' ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'}`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full bg-white transition-transform ${
                            enabled ? 'translate-x-3' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetDemoData, syncAllProperties } = usePms();

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-[22px] font-bold tracking-tight text-[#111827] dark:text-white">
          Suite Settings
        </h1>
        <p className="text-[13px] text-[#6B7280] dark:text-slate-400 mt-0.5">
          Portfolio defaults, currency display, check-in schedules, and theme preferences
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#EAECEB] dark:border-slate-800 p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11.5px] font-semibold text-[#374151] dark:text-slate-300 mb-1.5">
              Organization Name
            </label>
            <input
              value={settings.organizationName}
              onChange={(e) => updateSettings({ organizationName: e.target.value })}
              className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold text-[#374151] dark:text-slate-300 mb-1.5">
              Portfolio Display Currency
            </label>
            <select
              value={settings.currency}
              onChange={(e) =>
                updateSettings({ currency: e.target.value as 'USD' | 'EUR' | 'GBP' })
              }
              className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800"
            >
              <option value="USD">USD ($) — US Dollar</option>
              <option value="EUR">EUR (€) — Euro</option>
              <option value="GBP">GBP (£) — British Pound</option>
            </select>
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold text-[#374151] dark:text-slate-300 mb-1.5">
              Default Check-in Time
            </label>
            <input
              type="time"
              value={settings.defaultCheckInTime}
              onChange={(e) => updateSettings({ defaultCheckInTime: e.target.value })}
              className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
            />
          </div>

          <div>
            <label className="block text-[11.5px] font-semibold text-[#374151] dark:text-slate-300 mb-1.5">
              Default Check-out Time
            </label>
            <input
              type="time"
              value={settings.defaultCheckOutTime}
              onChange={(e) => updateSettings({ defaultCheckOutTime: e.target.value })}
              className="w-full h-9 px-3 text-xs rounded-lg border border-[#D1D5DB] dark:border-slate-700 bg-white dark:bg-slate-800 tabular-nums"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFF2F0] dark:border-slate-800 space-y-3.5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#111827] dark:text-white">
                Auto-dispatch Housekeeping on Check-Out
              </div>
              <div className="text-[11px] text-[#6B7280]">
                Automatically create a turnover task and mark the unit for cleaning upon departure
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  autoAssignHousekeepingOnCheckout: !settings.autoAssignHousekeepingOnCheckout,
                })
              }
              className={`w-10 h-5 rounded-full transition-colors flex items-center px-0.5 ${
                settings.autoAssignHousekeepingOnCheckout ? 'bg-[#184232]' : 'bg-[#D1D5DB]'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white transition-transform ${
                  settings.autoAssignHousekeepingOnCheckout ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#111827] dark:text-white">
                Interface Appearance
              </div>
              <div className="text-[11px] text-[#6B7280]">
                Switch between crisp hospitality daylight and dark executive view
              </div>
            </div>
            <div className="inline-flex bg-[#F5F6F5] dark:bg-slate-800 p-0.5 rounded-lg border border-[#EAECEB] dark:border-slate-700">
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'light' })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
                  settings.theme === 'light'
                    ? 'bg-white text-[#111827] shadow-2xs'
                    : 'text-[#6B7280]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Light
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ theme: 'dark' })}
                className={`px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 ${
                  settings.theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'text-[#6B7280]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Dark
              </button>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EFF2F0] dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={syncAllProperties}
            className="px-4 py-2 rounded-lg border border-[#D1D5DB] dark:border-slate-700 text-xs font-semibold hover:bg-[#F9FAFB] dark:hover:bg-slate-800"
          >
            Force Multi-Property Channel Sync
          </button>

          <button
            type="button"
            onClick={resetDemoData}
            className="px-4 py-2 rounded-lg border border-red-200 text-[#DC2626] text-xs font-semibold hover:bg-red-50 inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restore Baseline Portfolio Data
          </button>
        </div>
      </div>
    </div>
  );
};
